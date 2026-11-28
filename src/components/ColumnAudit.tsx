import { useState } from 'react';
import { CLOUD_MODEL_NAME } from '../lib/firebaseClient.ts';
import type {
  ClauseSeverity,
  CloudAuditResult,
} from '../types/safeclause.ts';

interface ColumnAuditProps {
  isOnline: boolean;
  isCloudConfigured: boolean;
  hasRedactedPayload: boolean;
  isAuditing: boolean;
  auditResult: CloudAuditResult | null;
  auditError: string | null;
  onRunCloudAudit: () => void;
}

function getSeverityBadgeClass(severity: ClauseSeverity): string {
  switch (severity) {
    case 'CRITICAL':
      return 'border-rose-500/40 bg-rose-500/15 text-rose-300';
    case 'HIGH':
      return 'border-orange-500/40 bg-orange-500/15 text-orange-300';
    case 'MEDIUM':
      return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
    case 'LOW':
      return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
  }
}

function getRiskColorClass(score: number): string {
  if (score >= 75) return 'text-rose-400';
  if (score >= 50) return 'text-orange-400';
  if (score >= 25) return 'text-amber-400';
  return 'text-emerald-400';
}

function getRiskBarClass(score: number): string {
  if (score >= 75) return 'bg-rose-500';
  if (score >= 50) return 'bg-orange-500';
  if (score >= 25) return 'bg-amber-500';
  return 'bg-emerald-500';
}

export function ColumnAudit({
  isOnline,
  isCloudConfigured,
  hasRedactedPayload,
  isAuditing,
  auditResult,
  auditError,
  onRunCloudAudit,
}: ColumnAuditProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const canRunCloudAudit =
    isOnline && isCloudConfigured && hasRedactedPayload && !isAuditing;

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => {
        setCopiedIndex((curr) => (curr === idx ? null : curr));
      }, 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg">
      <div className="border-b border-slate-800 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
            03 CLOUD RISK AUDIT
          </span>
          <span className="rounded-md border border-slate-700/80 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            {CLOUD_MODEL_NAME}
          </span>
        </div>
        <h2 className="mt-2 text-base font-bold text-slate-100">
          Risk Audit &amp; Counter-Offers
        </h2>
        <button
          type="button"
          disabled={!canRunCloudAudit}
          onClick={onRunCloudAudit}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-800/90 disabled:text-slate-400"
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
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
          </svg>
          {isAuditing ? 'Auditing...' : 'Run Deep Cloud Risk Audit'}
        </button>

        {!isOnline && (
          <p className="mt-2 text-center text-xs text-rose-300">
            Offline: cloud audit unavailable, local redaction still works.
          </p>
        )}

        {isOnline && !isCloudConfigured && (
          <p className="mt-2 text-center font-mono text-[11px] text-slate-400">
            Firebase not configured (VITE_FIREBASE_API_KEY,
            VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID,
            VITE_FIREBASE_APP_ID).
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {auditError && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
            <span className="font-semibold">Audit Error:</span> {auditError}
          </div>
        )}

        {!auditResult ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center">
            <p className="text-sm font-medium text-slate-300">
              {hasRedactedPayload
                ? 'Ready for anonymized cloud audit'
                : 'No scrubbed payload yet'}
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              {hasRedactedPayload
                ? 'Review Step 2 and click Run Deep Cloud Risk Audit to generate a Risk Score, Priorities, and Counter-Offers.'
                : 'Complete Step 1 local scrubbing first so only anonymized tokens are sent.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Risk Score Gauge */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Risk Score Gauge
                </span>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                  {auditResult.riskLevel}
                </span>
              </div>

              <div className="mt-2 flex items-baseline gap-2">
                <span
                  className={`font-mono text-3xl font-bold ${getRiskColorClass(
                    auditResult.riskScore,
                  )}`}
                >
                  {auditResult.riskScore}
                </span>
                <span className="font-mono text-xs text-slate-500">/ 100</span>
              </div>

              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all ${getRiskBarClass(
                    auditResult.riskScore,
                  )}`}
                  style={{ width: `${auditResult.riskScore}%` }}
                />
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                {auditResult.executiveSummary}
              </p>
            </div>

            {/* Top Negotiation Priorities */}
            {auditResult.topPriorities.length > 0 && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Top Negotiation Priorities
                </h3>
                <ol className="space-y-1.5 text-xs text-slate-200">
                  {auditResult.topPriorities.map((priority, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-sky-500/20 font-mono text-[10px] font-bold text-sky-300">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{priority}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* High-Risk Clauses */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                High-Risk Clauses ({auditResult.highRiskClauses.length})
              </h3>

              {auditResult.highRiskClauses.map((clause, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {clause.clauseTitle}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getSeverityBadgeClass(
                        clause.severity,
                      )}`}
                    >
                      {clause.severity}
                    </span>
                  </div>

                  {clause.sectionRef && (
                    <div className="mt-1 font-mono text-[11px] text-slate-500">
                      {clause.sectionRef}
                    </div>
                  )}

                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {clause.riskExplanation}
                  </p>

                  <div className="mt-2.5 rounded-md border border-emerald-500/25 bg-emerald-950/20 p-2.5">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-emerald-300">
                        Paste-Ready Counter-Offer
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(clause.counterOffer, idx)}
                        className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/25"
                      >
                        {copiedIndex === idx ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <p className="font-mono text-[11px] leading-relaxed text-slate-200">
                      {clause.counterOffer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
