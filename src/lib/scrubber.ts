import { createOnDeviceModel } from './firebaseClient.ts';
import type {
  EntityCategory,
  EntitySource,
  NanoAvailabilityState,
  RedactedSegment,
  RedactionSpan,
  ScrubResult,
} from '../types/safeclause.ts';

interface RawCandidate {
  start: number;
  end: number;
  original: string;
  category: EntityCategory;
  source: EntitySource;
}

const VALID_CATEGORIES = new Set<EntityCategory>([
  'NAME',
  'EMAIL',
  'PHONE',
  'BANK_ACCOUNT',
  'ID_NUMBER',
]);

function findAllOccurrences(
  haystack: string,
  needle: string,
): Array<{ start: number; end: number }> {
  if (!needle || needle.length < 2) return [];
  const matches: Array<{ start: number; end: number }> = [];
  let idx = 0;
  while (idx <= haystack.length - needle.length) {
    const found = haystack.indexOf(needle, idx);
    if (found === -1) break;
    matches.push({ start: found, end: found + needle.length });
    idx = found + needle.length;
  }
  return matches;
}

function collectRegexCandidates(text: string): RawCandidate[] {
  const candidates: RawCandidate[] = [];

  const addPattern = (
    regex: RegExp,
    category: EntityCategory,
    groupIndex = 0,
  ) => {
    const globalRegex = new RegExp(
      regex.source,
      regex.flags.includes('g') ? regex.flags : `${regex.flags}g`,
    );
    let match: RegExpExecArray | null;
    while ((match = globalRegex.exec(text)) !== null) {
      const value = match[groupIndex];
      if (!value || value.trim().length < 3) continue;
      const offsetInFull =
        groupIndex === 0 ? 0 : match[0].indexOf(value);
      const start = match.index + Math.max(0, offsetInFull);
      const end = start + value.length;
      candidates.push({
        start,
        end,
        original: value,
        category,
        source: 'regex',
      });
    }
  };

  // Emails
  addPattern(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    'EMAIL',
  );

  // Phone numbers (international and US formats)
  addPattern(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]\d{3,4}[\s.-]\d{3,4}\b/g,
    'PHONE',
  );

  // IBANs
  addPattern(
    /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/g,
    'BANK_ACCOUNT',
  );

  // SWIFT / BIC labeled
  addPattern(
    /\b(?:SWIFT|BIC)\s*[:#]?\s*([A-Z]{6}[A-Z0-9]{2,5})\b/gi,
    'BANK_ACCOUNT',
    1,
  );

  // Routing & bank account numbers labeled
  addPattern(
    /\b(?:Routing|ABA|Account(?:\s*(?:No\.?|Number|#))?)\s*[:#]?\s*(\d{6,17})\b/gi,
    'BANK_ACCOUNT',
    1,
  );

  // SSN / National ID / EIN / Tax ID / VAT ID
  addPattern(/\b\d{3}-\d{2}-\d{4}\b/g, 'ID_NUMBER');
  addPattern(/\b\d{2}-\d{7}\b/g, 'ID_NUMBER');
  addPattern(
    /\b(?:VAT|Tax\s*ID|EIN|SSN|National\s*ID)\s*(?:\/?\s*SSN)?\s*[:#]?\s*([A-Z]{0,2}[0-9-]{6,15})\b/gi,
    'ID_NUMBER',
    1,
  );

  return candidates;
}

/**
 * Heuristic local party/organization matcher used ONLY when Chrome Gemini Nano
 * is unavailable so the user still gets realistic [NAME_1] / [NAME_2] tokens
 * in browsers without Chrome 139+ Prompt API.
 */
function collectFallbackNameCandidates(text: string): RawCandidate[] {
  const candidates: RawCandidate[] = [];

  const labeledPatterns = [
    /(?:Client|Contractor|Vendor|Customer|Discloser|Recipient|Represented by|Authorized Signer|Contact|Signed by)\s*:\s*([A-Z][A-Za-z0-9.&' -]{2,48}?)(?=\s*(?:\(|,|Tax ID|VAT|EIN|located|reachable|email|phone|\n|$))/g,
    /\b([A-Z][A-Za-z0-9&' -]{2,40}\s+(?:LLC|Inc\.?|Corp\.?|Ltd\.?|Consulting|Holdings|Technologies|Labs))\b/g,
  ];

  for (const pattern of labeledPatterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const value = match[1]?.trim();
      if (!value || value.length < 3) continue;
      for (const occ of findAllOccurrences(text, value)) {
        candidates.push({
          start: occ.start,
          end: occ.end,
          original: value,
          category: 'NAME',
          source: 'regex',
        });
      }
    }
  }

  return candidates;
}

function parseNanoEntityLines(rawOutput: string, originalText: string): RawCandidate[] {
  const candidates: RawCandidate[] = [];
  const seenValues = new Set<string>();
  const lines = rawOutput.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim().replace(/^[-*•\d.)\s]+/, '');
    const pipeIndex = line.indexOf('|');
    if (pipeIndex === -1) continue;

    const rawCategory = line.slice(0, pipeIndex).trim().toUpperCase();
    let entityValue = line.slice(pipeIndex + 1).trim();
    entityValue = entityValue.replace(/^["'`]+|["'`]+$/g, '');

    if (!entityValue || entityValue.length < 2) continue;
    if (!VALID_CATEGORIES.has(rawCategory as EntityCategory)) continue;

    // Hallucination Guard: only accept entities that appear verbatim in originalText
    if (!originalText.includes(entityValue)) continue;

    const dedupeKey = `${rawCategory}::${entityValue}`;
    if (seenValues.has(dedupeKey)) continue;
    seenValues.add(dedupeKey);

    for (const occ of findAllOccurrences(originalText, entityValue)) {
      candidates.push({
        start: occ.start,
        end: occ.end,
        original: entityValue,
        category: rawCategory as EntityCategory,
        source: 'gemini-nano',
      });
    }
  }

  return candidates;
}

function parseTriageBullets(rawOutput: string): string[] {
  const bullets: string[] = [];
  for (const rawLine of rawOutput.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (/^[-*•]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const cleaned = trimmed.replace(/^([-*•]|\d+[.)])\s+/, '').trim();
      if (cleaned.length > 8 && !cleaned.includes('|')) {
        bullets.push(cleaned);
      }
    }
  }
  return bullets.slice(0, 2);
}

function buildDeterministicTriage(text: string): string[] {
  const lower = text.toLowerCase();
  const flags: string[] = [];

  if (lower.includes('net 90') || lower.includes('withhold')) {
    flags.push('Delayed Net 90 payment or broad withholding discretion detected');
  }
  if (lower.includes('immediately upon creation') || lower.includes('regardless of whether')) {
    flags.push('IP assignment before full payment settlement detected');
  }
  if (lower.includes('non-compete') || lower.includes('twenty-four (24) months') || lower.includes('in perpetuity')) {
    flags.push('Broad non-compete or perpetual restriction clause detected');
  }
  if (lower.includes('without any monetary cap') || lower.includes('indemnif')) {
    flags.push('Asymmetric or uncapped indemnification liability detected');
  }
  if (lower.includes('automatically renews') || lower.includes('non-refundable')) {
    flags.push('Strict auto-renewal lock-in or non-refundable prepayment detected');
  }

  if (flags.length === 0) {
    return [
      'Local PII safety-net scan completed across contact, banking, and ID fields.',
      'Review redacted tokens before transmitting anonymized payload for deep cloud audit.',
    ];
  }

  const bullet1 = `Local pre-screen flagged ${flags.length} commercial risk pattern${flags.length > 1 ? 's' : ''}: ${flags[0]}.`;
  const bullet2 =
    flags[1]
      ? `Secondary signal: ${flags[1]}. Verify placeholders before running cloud audit.`
      : 'Verify party placeholders ([NAME_1], [NAME_2]) and run deep cloud audit for counter-offers.';
  return [bullet1, bullet2];
}

function resolveCandidatesAndBuildResult(
  originalText: string,
  allCandidates: RawCandidate[],
  triageBullets: string[],
  triageSource: 'on-device' | 'local-fallback',
  durationMs: number,
): ScrubResult {
  // Longest-match-first, preferring gemini-nano over regex on identical ranges
  const sorted = [...allCandidates].sort((a, b) => {
    const lenDiff = (b.end - b.start) - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    if (a.source === 'gemini-nano' && b.source !== 'gemini-nano') return -1;
    if (b.source === 'gemini-nano' && a.source !== 'gemini-nano') return 1;
    return a.start - b.start;
  });

  const accepted: RawCandidate[] = [];
  for (const cand of sorted) {
    const overlaps = accepted.some(
      (existing) => cand.start < existing.end && cand.end > existing.start,
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  // Sort left-to-right for stable numbering ([NAME_1], [NAME_2], ...)
  accepted.sort((a, b) => a.start - b.start);

  const nameToToken = new Map<string, string>();
  const partyMap: Record<string, string> = {};
  let nameCounter = 0;

  const spans: RedactionSpan[] = accepted.map((cand) => {
    let token: string;
    if (cand.category === 'NAME') {
      const normalized = cand.original.trim().toLowerCase();
      const existingToken = nameToToken.get(normalized);
      if (existingToken) {
        token = existingToken;
      } else {
        nameCounter += 1;
        token = `[NAME_${nameCounter}]`;
        nameToToken.set(normalized, token);
        partyMap[token] = cand.original;
      }
    } else {
      token = `[${cand.category}]`;
    }

    return {
      start: cand.start,
      end: cand.end,
      token,
      original: cand.original,
      category: cand.category,
      source: cand.source,
    };
  });

  const segments: RedactedSegment[] = [];
  let cursor = 0;
  let nanoEntitiesCount = 0;
  let regexEntitiesCount = 0;

  for (const span of spans) {
    if (span.start > cursor) {
      segments.push({
        text: originalText.slice(cursor, span.start),
        isToken: false,
      });
    }
    segments.push({
      text: span.token,
      isToken: true,
      token: span.token,
      category: span.category,
      source: span.source,
    });
    if (span.source === 'gemini-nano') {
      nanoEntitiesCount += 1;
    } else {
      regexEntitiesCount += 1;
    }
    cursor = span.end;
  }

  if (cursor < originalText.length) {
    segments.push({
      text: originalText.slice(cursor),
      isToken: false,
    });
  }

  const redactedText = segments.map((s) => s.text).join('');

  return {
    redactedText,
    segments,
    spans,
    triageBullets,
    triageSource,
    nanoEntitiesCount,
    regexEntitiesCount,
    partyMap,
    durationMs,
  };
}

/**
 * Deterministic regex safety net that always runs immediately before any cloud call
 * so even manual edits in Step 2 cannot accidentally re-introduce raw PII.
 */
export function applyRegexSafetyNet(text: string): {
  sanitizedText: string;
  extraRedactions: number;
} {
  const regexCandidates = collectRegexCandidates(text);
  if (regexCandidates.length === 0) {
    return { sanitizedText: text, extraRedactions: 0 };
  }

  const res = resolveCandidatesAndBuildResult(
    text,
    regexCandidates,
    [],
    'local-fallback',
    0,
  );
  return {
    sanitizedText: res.redactedText,
    extraRedactions: res.spans.length,
  };
}

export async function runLocalScrubAndTriage(
  rawText: string,
  nanoStatus: NanoAvailabilityState,
): Promise<ScrubResult> {
  const startTime = performance.now();
  const regexCandidates = collectRegexCandidates(rawText);

  if (nanoStatus === 'available') {
    try {
      const model = createOnDeviceModel();
      const prompt = [
        'Extract sensitive entities from the contract text below and write a 2-bullet risk triage.',
        'STRICT FORMAT RULES:',
        '1. First, list sensitive entities one per line using ONLY: TYPE | exact verbatim text',
        '   Allowed TYPE values: NAME, EMAIL, PHONE, BANK_ACCOUNT, ID_NUMBER',
        '   Copy the exact substring character-for-character from the document. Do not rewrite or paraphrase.',
        '2. Then write "TRIAGE:" followed by exactly 2 short bullet points ("- ...") summarizing document type and main commercial risk.',
        '',
        'DOCUMENT:',
        rawText.slice(0, 12000),
      ].join('\n');

      const result = await model.generateContent(prompt);
      const outputText = result.response.text();
      const nanoCandidates = parseNanoEntityLines(outputText, rawText);
      const parsedTriage = parseTriageBullets(outputText);
      const triageBullets =
        parsedTriage.length >= 2
          ? parsedTriage
          : buildDeterministicTriage(rawText);

      // If Nano missed names on a long doc, still ensure deterministic regex catches structured PII
      const combined = [...nanoCandidates, ...regexCandidates];
      const elapsed = Math.round(performance.now() - startTime);

      return resolveCandidatesAndBuildResult(
        rawText,
        combined,
        triageBullets,
        'on-device',
        elapsed,
      );
    } catch {
      // Fall back gracefully to local deterministic regex safety net
    }
  }

  const fallbackNames = collectFallbackNameCandidates(rawText);
  const combinedFallback = [...fallbackNames, ...regexCandidates];
  const triageBullets = buildDeterministicTriage(rawText);
  const elapsed = Math.round(performance.now() - startTime);

  return resolveCandidatesAndBuildResult(
    rawText,
    combinedFallback,
    triageBullets,
    'local-fallback',
    elapsed,
  );
}
