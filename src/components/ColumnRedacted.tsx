import { useState } from 'react';
import type { EntityCategory, ScrubResult } from '../types/safeclause.ts';

interface ColumnRedactedProps {
  scrubResult: ScrubResult | null;
  editedRedactedText: string;
  isEditing: boolean;
  onToggleEdit: () => void;
  onChangeEditedText: (value: string) => void;
}

const ENTITY_CATEGORIES: EntityCategory[] = [
  'NAME',
  'EMAIL',
  'PHONE',
  'BANK_ACCOUNT',
  'ID_NUMBER',
];

export function ColumnRedacted({
  scrubResult,
  editedRedactedText,
  isEditing,
  onToggleEdit,
  onChangeEditedText,
}: ColumnRedactedProps) {
  const [showPartyMap, setShowPartyMap] = useState(false);

  const partyEntries = scrubResult
    ? Object.entries(scrubResult.partyMap)
    : [];

  const categoryCounts = ENTITY_CATEGORIES.reduce<Record<EntityCategory, number>>(
    (acc, cat) => {
      acc[cat] = scrubResult
        ? scrubResult.spans.filter((span) => span.category === cat).length
        : 0;
      return acc;
    },
    {
      NAME: 0,
      EMAIL: 0,
      PHONE: 0,
      BANK_ACCOUNT: 0,
      ID_NUMBER: 0,
    },
  );

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg">
      <div className="flex items-start justify-between border-b border-slate-800 px-4 py-3.5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
            02 REDACTED PAYLOAD
          </span>
          <h2 className="mt-2 text-base font-bold text-slate-100">
            Redacted Text &amp; Quick Triage
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Inspect &amp; edit before any scrubbed byte leaves your device.
          </p>
        </div>

        {scrubResult && (
          <button
            type="button"
            onClick={onToggleEdit}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
              isEditing
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-600'
            }`}
          >
            {isEditing ? 'Done Editing' : 'Edit Text'}
          </button>
        )}
      </div>

      <div className="border-b border-slate-800/80 bg-slate-950/40 px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {ENTITY_CATEGORIES.map((category) => (
            <span
              key={category}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                categoryCounts[category] > 0
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-slate-800 bg-slate-900/80 text-slate-400'
              }`}
            >
              <span>{category}</span>
              <span className="font-semibold text-slate-200">
                {categoryCounts[category]}
              </span>
            </span>
          ))}
        </div>
      </div>

      {!scrubResult ? (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-slate-800 bg-slate-950 text-slate-500">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-300">
            Waiting for local redaction
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Select a sample or paste a contract in Step 1, then click{' '}
            <span className="text-emerald-400">Scrub locally</span> to redact
            PII on-device with zero bytes transmitted.
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-950/70 px-3 py-2">
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2 w-2 rounded-sm bg-emerald-400" />
                Gemini Nano ({scrubResult.nanoEntitiesCount})
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2 w-2 rounded-sm bg-amber-400" />
                Regex safety net ({scrubResult.regexEntitiesCount})
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {scrubResult.durationMs} ms · 0 B sent
            </span>
          </div>

          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-200">
                2-Bullet Local Triage Summary
              </span>
              <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                {scrubResult.triageSource === 'on-device'
                  ? 'on-device'
                  : 'local regex'}
              </span>
            </div>
            <ul className="space-y-1 text-xs leading-relaxed text-slate-200">
              {scrubResult.triageBullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {isEditing ? (
            <textarea
              value={editedRedactedText}
              onChange={(e) => onChangeEditedText(e.target.value)}
              spellCheck={false}
              className="min-h-[290px] w-full flex-1 resize-y rounded-lg border border-emerald-500/40 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
            />
          ) : (
            <div className="max-h-[340px] min-h-[260px] flex-1 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-200">
              {scrubResult.segments.map((seg, i) => {
                if (!seg.isToken) {
                  return <span key={i}>{seg.text}</span>;
                }
                const isNano = seg.source === 'gemini-nano';
                return (
                  <span
                    key={i}
                    title={`${seg.category ?? 'ENTITY'} redacted by ${
                      isNano ? 'Gemini Nano (on-device)' : 'Regex safety net'
                    }`}
                    className={`mx-0.5 inline-block rounded px-1.5 py-0.5 font-semibold ${
                      isNano
                        ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                        : 'border border-amber-500/40 bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </div>
          )}

          {partyEntries.length > 0 && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
              <button
                type="button"
                onClick={() => setShowPartyMap((prev) => !prev)}
                className="flex w-full items-center justify-between text-left text-xs font-medium text-slate-300 hover:text-slate-100"
              >
                <span>
                  Local Party Placeholder Map ({partyEntries.length} kept
                  on-device)
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {showPartyMap ? 'Hide' : 'Show'}
                </span>
              </button>
              {showPartyMap && (
                <div className="mt-2 space-y-1 border-t border-slate-800 pt-2 font-mono text-[11px]">
                  {partyEntries.map(([token, original]) => (
                    <div
                      key={token}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-emerald-300">{token}</span>
                      <span className="truncate text-slate-400">{original}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
