import {
  CLOUD_MODEL_NAME,
  createCloudAuditModel,
} from './firebaseClient.ts';
import { applyRegexSafetyNet } from './scrubber.ts';
import type { CloudAuditResult } from '../types/safeclause.ts';

export async function runCloudRiskAudit(
  reviewedPayload: string,
): Promise<{ result: CloudAuditResult; finalSentText: string }> {
  const model = createCloudAuditModel();
  if (!model) {
    throw new Error(
      'Firebase AI Logic cloud credentials are not configured in .env.',
    );
  }

  // Always enforce deterministic regex safety net immediately prior to any cloud call
  const { sanitizedText } = applyRegexSafetyNet(reviewedPayload);

  const prompt = [
    'You are SafeClause, a senior commercial contract risk auditor.',
    'Analyze the ANONYMIZED contract/document below.',
    'IMPORTANT: Preserve placeholder tokens such as [NAME_1], [NAME_2], [EMAIL], [PHONE], [BANK_ACCOUNT], [ID_NUMBER] verbatim in your summary and counter-offer clauses so the user can paste them directly back into their redlined document.',
    'Identify predatory payment terms, IP traps, overbroad non-competes, uncapped liability/indemnity, auto-renewal lock-ins, or unilateral termination.',
    '',
    'ANONYMIZED DOCUMENT:',
    sanitizedText,
  ].join('\n');

  const bytesSent = new TextEncoder().encode(prompt).length;
  const startTime = performance.now();

  const responseResult = await model.generateContent(prompt);
  const rawJson = responseResult.response.text();
  const durationMs = Math.round(performance.now() - startTime);
  const inferenceSource =
    responseResult.response.inferenceSource ?? 'in_cloud';

  let parsed: Omit<
    CloudAuditResult,
    'bytesSent' | 'inferenceSource' | 'modelName' | 'durationMs'
  >;

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Cloud model returned a non-JSON audit response.');
  }

  const normalizedScore = Math.max(
    0,
    Math.min(100, Math.round(Number(parsed.riskScore) || 0)),
  );

  return {
    finalSentText: sanitizedText,
    result: {
      riskScore: normalizedScore,
      riskLevel: parsed.riskLevel || 'HIGH',
      executiveSummary:
        parsed.executiveSummary || 'Commercial risk audit completed.',
      topPriorities: Array.isArray(parsed.topPriorities)
        ? parsed.topPriorities
        : [],
      highRiskClauses: Array.isArray(parsed.highRiskClauses)
        ? parsed.highRiskClauses
        : [],
      bytesSent,
      inferenceSource: String(inferenceSource).toUpperCase(),
      modelName: CLOUD_MODEL_NAME,
      durationMs,
    },
  };
}
