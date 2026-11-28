import { useState } from 'react';
import type {
  InferenceState,
  NanoAvailabilityState,
  TelemetryEntry,
} from '../types/safeclause.ts';

interface TelemetryHeaderProps {
  isOnline: boolean;
  nanoStatus: NanoAvailabilityState;
  downloadProgress: number | null;
  inferenceState: InferenceState;
  totalBytesSent: number;
  lastBytesSent: number | null;
  telemetryLog: TelemetryEntry[];
  onDownloadNano: () => void;
  onRefreshNano: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `~${(bytes / 1024).toFixed(1)} KB`;
}

export function TelemetryHeader({
  isOnline,
  nanoStatus,
  downloadProgress,
  inferenceState,
  totalBytesSent,
  lastBytesSent,
  telemetryLog,
  onDownloadNano,
  onRefreshNano,
}: TelemetryHeaderProps) {
  const [showLog, setShowLog] = useState(false);

  const renderNanoBadge = () => {
    if (nanoStatus === 'available') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Gemini Nano: Ready (Local)
        </span>
      );
    }

    if (nanoStatus === 'downloadable') {
      return (
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Gemini Nano: Not downloaded
          </span>
          <button
            type="button"
            onClick={onDownloadNano}
            className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Download Gemini Nano
          </button>
        </div>
      );
    }

    if (nanoStatus === 'downloading') {
      const pct =
        downloadProgress !== null ? Math.round(downloadProgress * 100) : 0;
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
          Downloading Nano: {pct}%
        </span>
      );
    }

    if (nanoStatus === 'checking') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-400">
          Checking Nano...
        </span>
      );
    }

    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/90 bg-slate-900/90 px-3 py-1 text-xs text-slate-300">
        <span className="font-medium text-slate-200">
          Gemini Nano: Unavailable
        </span>
        <span className="hidden text-slate-400 sm:inline">
          (Chrome 139+ &amp; Prompt API flag)
        </span>
        <button
          type="button"
          onClick={onRefreshNano}
          title="Re-check Chrome Gemini Nano availability"
          className="ml-1 text-slate-400 transition hover:text-white"
        >
          ↻
        </button>
      </div>
    );
  };

  const renderInferencePill = () => {
    if (inferenceState === 'RUNNING_ON_DEVICE') {
      return (
        <span className="inline-flex animate-pulse-fast items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 font-mono text-xs font-semibold text-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          RUNNING ON-DEVICE (0 bytes sent)
        </span>
      );
    }

    if (inferenceState === 'RUNNING_IN_CLOUD') {
      return (
        <span className="inline-flex animate-pulse-fast items-center gap-1.5 rounded-full border border-sky-400/50 bg-sky-500/20 px-3 py-1 font-mono text-xs font-semibold text-sky-200">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          RUNNING IN CLOUD
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 font-mono text-xs font-medium text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
        IDLE
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-100">
                SafeClause
              </h1>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                #BuildHybridAI 2026
              </span>
            </div>
            <p className="text-xs text-slate-400">
              On-Device PII Redaction + Cloud Gemini Risk Audit
            </p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isOnline
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isOnline ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            {isOnline ? 'Online' : 'Offline'}
          </span>

          {renderNanoBadge()}
          {renderInferencePill()}

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 font-mono text-xs text-slate-300">
            <span className="text-slate-400">
              Last:{' '}
              <span className="font-semibold text-slate-100">
                {lastBytesSent !== null ? formatBytes(lastBytesSent) : '0 B'}
              </span>
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-400">
              Total:{' '}
              <span
                className={
                  totalBytesSent === 0
                    ? 'font-semibold text-emerald-400'
                    : 'font-semibold text-sky-300'
                }
              >
                {formatBytes(totalBytesSent)}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900 px-3 py-1 font-mono text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            Log ({telemetryLog.length})
            <span className="text-[10px] text-slate-400">
              {showLog ? '⌃' : '⌄'}
            </span>
          </button>

          {showLog && (
            <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-slate-800 bg-slate-950 p-3 shadow-2xl sm:w-96">
              <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Live Telemetry Log
                </span>
                <button
                  type="button"
                  onClick={() => setShowLog(false)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Close
                </button>
              </div>
              {telemetryLog.length === 0 ? (
                <p className="py-3 text-center text-xs text-slate-500">
                  No inference events yet. Run Stage 1 scrubbing to log local
                  telemetry.
                </p>
              ) : (
                <div className="max-h-56 space-y-1.5 overflow-y-auto font-mono text-[11px]">
                  {telemetryLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">
                          {entry.stage}
                        </span>
                        <span
                          className={
                            entry.bytesSent === 0
                              ? 'text-emerald-400'
                              : 'text-sky-300'
                          }
                        >
                          {entry.bytesSent} B · {entry.inferenceSource}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {entry.timestamp} · {entry.note}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
