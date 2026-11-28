import { useEffect, useState } from 'react';
import { SAMPLE_DOCUMENTS } from '../data/sampleDocuments.ts';

interface HeroSlide {
  sampleId: string;
  badge: string;
  title: string;
  description: string;
  tags: string[];
  tokenSummary: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    sampleId: 'freelance-contract',
    badge: 'FREELANCE CONTRACT',
    title: 'Freelance Software Contract (Net 90 & IP Grab)',
    description:
      'Redacts contractor & client names, SSN/EIN, IBAN, and contacts while catching Net 90 withholding, pre-payment IP transfer, and uncapped indemnity.',
    tags: ['Net 90 Trap', 'IP Pre-Grab', '24-mo Non-Compete'],
    tokenSummary: '11+ PII tokens scrubbed locally',
  },
  {
    sampleId: 'startup-nda',
    badge: 'ADVISOR NDA',
    title: 'One-Way Startup NDA (Residuals Trap)',
    description:
      'Redacts founder & company identities, EIN/Tax ID, IBAN, and contacts while flagging one-way IP residuals and a perpetual restriction.',
    tags: ['Residuals Trap', 'One-Way NDA', 'Perpetual Secrecy'],
    tokenSummary: '9+ PII tokens scrubbed locally',
  },
  {
    sampleId: 'vendor-invoice',
    badge: 'VENDOR INVOICE',
    title: 'Vendor Invoice & SaaS Order (Hidden Penalties)',
    description:
      'Redacts vendor billing contacts, VAT ID, IBAN/SWIFT, and signers while exposing 35% uncapped renewals and 120-day cancellation lock-ins.',
    tags: ['Auto-Renew Trap', '35% Fee Hike', 'Non-Refundable'],
    tokenSummary: '10+ PII tokens scrubbed locally',
  },
];

interface HeroLandingProps {
  onJumpToWorkspace: () => void;
  onLoadSampleIntoStep1: (content: string) => void;
}

export function HeroLanding({
  onJumpToWorkspace,
  onLoadSampleIntoStep1,
}: HeroLandingProps) {
  const [activeIndex, setActiveIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleLoadSlide = () => {
    const sample =
      SAMPLE_DOCUMENTS.find((doc) => doc.id === currentSlide.sampleId) ??
      SAMPLE_DOCUMENTS[0];
    onLoadSampleIntoStep1(sample.content);
  };

  return (
    <section
      aria-label="SafeClause Zero-PII Hybrid AI Overview"
      className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900/95 via-slate-950 to-indigo-950/40 p-6 shadow-2xl sm:p-8 lg:p-10"
    >
      {/* Ambient background glow matching dark emerald + sky/indigo accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Hero Narrative & CTA */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              ZERO-TRUST PRIVACY FIREWALL
            </span>
            <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
              GEMINI NANO + CLOUD GEMINI
            </span>
          </div>

          <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
            Zero-PII{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Local Redaction
            </span>{' '}
            +{' '}
            <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-amber-300 bg-clip-text text-transparent">
              Cloud Risk Intelligence
            </span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Paste any sensitive contract, NDA, or invoice. Chrome&apos;s
            on-device Gemini Nano scrubs PII at{' '}
            <span className="font-mono font-semibold text-emerald-400">
              0 bytes sent
            </span>{' '}
            before Firebase AI Logic audits anonymized clauses for hidden traps
            and paste-ready counter-offers.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onJumpToWorkspace}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Jump to Workspace
              <span aria-hidden="true">↓</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={onJumpToWorkspace}
                className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 font-medium text-emerald-300 transition hover:bg-emerald-500/20"
              >
                01 LOCAL SCRUB
              </button>
              <span className="text-slate-600">→</span>
              <button
                type="button"
                onClick={onJumpToWorkspace}
                className="rounded-md border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 font-medium text-sky-300 transition hover:bg-sky-500/20"
              >
                02 REDACTED PAYLOAD
              </button>
              <span className="text-slate-600">→</span>
              <button
                type="button"
                onClick={onJumpToWorkspace}
                className="rounded-md border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-1.5 font-medium text-indigo-300 transition hover:bg-indigo-500/20"
              >
                03 CLOUD RISK AUDIT
              </button>
            </div>
          </div>
        </div>

        {/* Right Interactive Auto-Playing Case Card */}
        <div
          className="lg:col-span-5"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-5 shadow-xl backdrop-blur">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  {currentSlide.badge}
                </span>
                <span className="text-xs text-slate-400">
                  {isPaused ? 'Paused' : 'Auto-playing'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous sample scenario"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next sample scenario"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  ›
                </button>
              </div>
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-100">
              {currentSlide.title}
            </h3>

            <p className="mt-2 min-h-[54px] text-xs leading-relaxed text-slate-300">
              {currentSlide.description}
            </p>

            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {currentSlide.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-800 bg-slate-900/90 px-2 py-1 text-[11px] font-medium text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.sampleId}
                      type="button"
                      aria-label={`Select ${slide.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-5 bg-cyan-400'
                          : 'w-1.5 bg-slate-700 hover:bg-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {currentSlide.tokenSummary}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLoadSlide}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/25"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.4l-1.9-5.8L4 10.7l6.1-1.9z" />
                </svg>
                Load into Step 1
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
