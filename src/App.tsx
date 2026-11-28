import { useEffect, useRef, useState } from 'react';
import { ColumnAudit } from './components/ColumnAudit.tsx';
import { ColumnInput } from './components/ColumnInput.tsx';
import { ColumnRedacted } from './components/ColumnRedacted.tsx';
import { HeroLanding } from './components/HeroLanding.tsx';
import { TelemetryHeader } from './components/TelemetryHeader.tsx';
import { SAMPLE_DOCUMENTS } from './data/sampleDocuments.ts';
import { runCloudRiskAudit } from './lib/cloudAuditor.ts';
import {
  checkNanoAvailability,
  createOnDeviceModel,
  isCloudConfigured,
} from './lib/firebaseClient.ts';
import { runLocalScrubAndTriage } from './lib/scrubber.ts';
import type {
  CloudAuditResult,
  InferenceState,
  NanoAvailabilityState,
  ScrubResult,
  TelemetryEntry,
} from './types/safeclause.ts';

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function App() {
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const inputTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [nanoStatus, setNanoStatus] =
    useState<NanoAvailabilityState>('checking');
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [inferenceState, setInferenceState] = useState<InferenceState>('IDLE');

  const [rawText, setRawText] = useState<string>(SAMPLE_DOCUMENTS[0].content);
  const [scrubResult, setScrubResult] = useState<ScrubResult | null>(null);
  const [editedRedactedText, setEditedRedactedText] = useState<string>('');
  const [isEditingRedacted, setIsEditingRedacted] = useState<boolean>(false);

  const [auditResult, setAuditResult] = useState<CloudAuditResult | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  const [totalBytesSent, setTotalBytesSent] = useState<number>(0);
  const [lastBytesSent, setLastBytesSent] = useState<number | null>(null);
  const [telemetryLog, setTelemetryLog] = useState<TelemetryEntry[]>([]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    void checkNanoAvailability().then((status) => {
      setNanoStatus(status);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const appendTelemetry = (entry: Omit<TelemetryEntry, 'id' | 'timestamp'>) => {
    setTelemetryLog((prev) => [
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: formatTime(),
      },
      ...prev.slice(0, 14),
    ]);
  };

  const handleRefreshNano = () => {
    setNanoStatus('checking');
    void checkNanoAvailability().then((status) => {
      setNanoStatus(status);
    });
  };

  const handleDownloadNano = async () => {
    setNanoStatus('downloading');
    setDownloadProgress(0);
    try {
      const model = createOnDeviceModel();
      await model.initializeDeviceModel((progress) => {
        setDownloadProgress(progress);
      });
      const updated = await checkNanoAvailability();
      setNanoStatus(updated === 'unavailable' ? 'available' : updated);
      setDownloadProgress(null);
    } catch {
      const updated = await checkNanoAvailability();
      setNanoStatus(updated);
      setDownloadProgress(null);
    }
  };

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      inputTextareaRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleSelectSample = (content: string) => {
    setRawText(content);
    setScrubResult(null);
    setEditedRedactedText('');
    setIsEditingRedacted(false);
    setAuditResult(null);
    setAuditError(null);
  };

  const handleLoadFromHero = (content: string) => {
    handleSelectSample(content);
    scrollToWorkspace();
  };

  const handleClear = () => {
    setRawText('');
    setScrubResult(null);
    setEditedRedactedText('');
    setIsEditingRedacted(false);
    setAuditResult(null);
    setAuditError(null);
  };

  const handleScrubLocally = async () => {
    if (!rawText.trim()) return;
    setInferenceState('RUNNING_ON_DEVICE');
    setAuditError(null);

    try {
      const res = await runLocalScrubAndTriage(rawText, nanoStatus);
      setScrubResult(res);
      setEditedRedactedText(res.redactedText);
      setIsEditingRedacted(false);
      setAuditResult(null);

      appendTelemetry({
        stage: 'STAGE_1_LOCAL',
        inferenceSource:
          res.triageSource === 'on-device' ? 'ON_DEVICE' : 'REGEX_LOCAL',
        bytesSent: 0,
        note: `Redacted ${res.spans.length} tokens`,
      });
    } finally {
      setInferenceState('IDLE');
    }
  };

  const handleRunCloudAudit = async () => {
    const payloadToAudit = editedRedactedText || scrubResult?.redactedText || '';
    if (!payloadToAudit.trim() || !isOnline || !isCloudConfigured) return;

    setInferenceState('RUNNING_IN_CLOUD');
    setAuditError(null);

    try {
      const { result } = await runCloudRiskAudit(payloadToAudit);
      setAuditResult(result);
      setTotalBytesSent((prev) => prev + result.bytesSent);
      setLastBytesSent(result.bytesSent);

      appendTelemetry({
        stage: 'STAGE_2_CLOUD',
        inferenceSource: result.inferenceSource,
        bytesSent: result.bytesSent,
        note: `${result.modelName} (${result.durationMs} ms)`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to complete cloud risk audit.';
      setAuditError(message);
    } finally {
      setInferenceState('IDLE');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <TelemetryHeader
        isOnline={isOnline}
        nanoStatus={nanoStatus}
        downloadProgress={downloadProgress}
        inferenceState={inferenceState}
        totalBytesSent={totalBytesSent}
        lastBytesSent={lastBytesSent}
        telemetryLog={telemetryLog}
        onDownloadNano={handleDownloadNano}
        onRefreshNano={handleRefreshNano}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-5 px-4 py-5 sm:px-6">
        <HeroLanding
          onJumpToWorkspace={scrollToWorkspace}
          onLoadSampleIntoStep1={handleLoadFromHero}
        />

        {!isCloudConfigured && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-950/25 px-4 py-3 text-xs text-amber-100">
            <span className="mt-0.5 text-sm text-amber-400" aria-hidden="true">
              ⚠
            </span>
            <div className="leading-relaxed">
              <div className="font-semibold text-amber-300">
                Firebase Cloud Audit Setup Required (Stage 1 Local Redaction
                Works Offline)
              </div>
              <p className="mt-0.5 text-amber-100/90">
                Missing environment variables:{' '}
                <code className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
                  VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN,
                  VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID
                </code>
                . Copy{' '}
                <code className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
                  .env.example
                </code>{' '}
                to{' '}
                <code className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
                  .env
                </code>{' '}
                and follow the Firebase AI Logic setup in{' '}
                <code className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
                  README.md
                </code>{' '}
                to unlock Stage 2 cloud audits.
              </p>
            </div>
          </div>
        )}

        <div
          id="workspace"
          ref={workspaceRef}
          className="scroll-mt-20 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          <ColumnInput
            rawText={rawText}
            isScrubbing={inferenceState === 'RUNNING_ON_DEVICE'}
            textareaRef={inputTextareaRef}
            onChangeText={setRawText}
            onSelectSample={handleSelectSample}
            onScrubLocally={handleScrubLocally}
            onClear={handleClear}
          />

          <ColumnRedacted
            scrubResult={scrubResult}
            editedRedactedText={editedRedactedText}
            isEditing={isEditingRedacted}
            onToggleEdit={() => setIsEditingRedacted((prev) => !prev)}
            onChangeEditedText={setEditedRedactedText}
          />

          <ColumnAudit
            isOnline={isOnline}
            isCloudConfigured={isCloudConfigured}
            hasRedactedPayload={Boolean(scrubResult)}
            isAuditing={inferenceState === 'RUNNING_IN_CLOUD'}
            auditResult={auditResult}
            auditError={auditError}
            onRunCloudAudit={handleRunCloudAudit}
          />
        </div>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-3 text-center text-[11px] text-slate-500 sm:px-6">
        <span className="font-medium text-slate-400">Honest Limits:</span>{' '}
        Informational commercial risk analysis only, not legal advice. On-device
        Gemini Nano requires Chrome 139+ desktop; other browsers automatically
        use the deterministic regex safety net. Always review Step 2 before
        cloud audit.
      </footer>
    </div>
  );
}

export default App;
