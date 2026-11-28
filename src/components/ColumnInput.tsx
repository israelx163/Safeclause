import type { RefObject } from 'react';
import { SAMPLE_DOCUMENTS } from '../data/sampleDocuments.ts';

interface ColumnInputProps {
  rawText: string;
  isScrubbing: boolean;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  onChangeText: (value: string) => void;
  onSelectSample: (content: string) => void;
  onScrubLocally: () => void;
  onClear: () => void;
}

export function ColumnInput({
  rawText,
  isScrubbing,
  textareaRef,
  onChangeText,
  onSelectSample,
  onScrubLocally,
  onClear,
}: ColumnInputProps) {
  const charCount = rawText.length;
  const wordCount = rawText.trim()
    ? rawText.trim().split(/\s+/).length
    : 0;

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg">
      <div className="flex items-start justify-between border-b border-slate-800 px-4 py-3.5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            01 LOCAL SCRUB
          </span>
          <h2 className="mt-2 text-base font-bold text-slate-100">
            Raw Sensitive Document
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Stays strictly on your device. Never transmitted raw.
          </p>
        </div>

        {rawText.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      <div className="border-b border-slate-800/80 bg-slate-950/40 px-4 py-3">
        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          ONE-CLICK FICTIONAL SAMPLES
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.content)}
              className="flex flex-col rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-left transition hover:border-emerald-500/50 hover:bg-slate-900"
            >
              <span className="text-xs font-semibold text-slate-100">
                {sample.label}
              </span>
              <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
                {sample.subtitle}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <textarea
          ref={textareaRef}
          value={rawText}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Paste a sensitive contract, NDA, or vendor invoice containing names, emails, IBAN/bank accounts, or tax IDs..."
          spellCheck={false}
          className="min-h-[340px] w-full flex-1 resize-y rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-200 placeholder-slate-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
        />

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-slate-500">
            {charCount.toLocaleString()} chars · {wordCount.toLocaleString()} words
          </span>

          <button
            type="button"
            disabled={!rawText.trim() || isScrubbing}
            onClick={onScrubLocally}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            {isScrubbing ? 'Scrubbing locally...' : 'Scrub locally'}
          </button>
        </div>
      </div>
    </section>
  );
}
