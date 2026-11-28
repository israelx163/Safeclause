import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from 'firebase/app-check';
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  Schema,
  type AI,
  type GenerativeModel,
} from 'firebase/ai';
import type { NanoAvailabilityState } from '../types/safeclause.ts';

interface LanguageModelGlobal {
  availability?: (options?: {
    expectedInputs?: Array<{ type: string; languages?: string[] }>;
    expectedOutputs?: Array<{ type: string; languages?: string[] }>;
  }) => Promise<string>;
}

declare global {
  interface Window {
    FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
    LanguageModel?: LanguageModelGlobal;
  }
}

const LOCAL_APP_NAME = 'safeclause-local-only';
const CLOUD_APP_NAME = 'safeclause-cloud';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

const recaptchaSiteKey =
  import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY?.trim() || '';
const debugTokenEnv = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN?.trim() || '';

export const CLOUD_MODEL_NAME =
  import.meta.env.VITE_CLOUD_MODEL?.trim() || 'gemini-2.5-flash';

export const isCloudConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let cachedLocalAi: AI | null = null;
let cachedCloudAi: AI | null = null;
let appCheckInitialized = false;

function getOrCreateLocalApp(): FirebaseApp {
  const existing = getApps().find((a) => a.name === LOCAL_APP_NAME);
  if (existing) return existing;

  return initializeApp(
    {
      apiKey: firebaseConfig.apiKey || 'local-only-placeholder-key',
      projectId: firebaseConfig.projectId || 'safeclause-local-only',
      appId: firebaseConfig.appId || '1:000000000000:web:localonly',
    },
    LOCAL_APP_NAME,
  );
}

function getOrCreateCloudApp(): FirebaseApp | null {
  if (!isCloudConfigured) return null;

  const existing = getApps().find((a) => a.name === CLOUD_APP_NAME);
  if (existing) return existing;

  const app = initializeApp(firebaseConfig, CLOUD_APP_NAME);

  if (!appCheckInitialized && recaptchaSiteKey && typeof window !== 'undefined') {
    if (debugTokenEnv) {
      window.FIREBASE_APPCHECK_DEBUG_TOKEN =
        debugTokenEnv === 'true' ? true : debugTokenEnv;
    }
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
      appCheckInitialized = true;
    } catch {
      // App Check already initialized or unavailable in non-browser context
    }
  }

  return app;
}

export function getLocalAI(): AI {
  if (cachedLocalAi) return cachedLocalAi;
  const app = getOrCreateLocalApp();
  cachedLocalAi = getAI(app, { backend: new GoogleAIBackend() });
  return cachedLocalAi;
}

export function getCloudAI(): AI | null {
  if (!isCloudConfigured) return null;
  if (cachedCloudAi) return cachedCloudAi;
  const app = getOrCreateCloudApp();
  if (!app) return null;
  cachedCloudAi = getAI(app, { backend: new GoogleAIBackend() });
  return cachedCloudAi;
}

export function createOnDeviceModel(): GenerativeModel {
  const ai = getLocalAI();
  return getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: 'text', languages: ['en'] }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
      },
    },
  });
}

const cloudAuditResponseSchema = Schema.object({
  properties: {
    riskScore: Schema.integer({
      description: 'Overall commercial risk score from 0 (safe) to 100 (extreme risk).',
    }),
    riskLevel: Schema.enumString({
      enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    }),
    executiveSummary: Schema.string({
      description: 'Concise 2-3 sentence summary referencing party tokens like [NAME_1].',
    }),
    topPriorities: Schema.array({
      items: Schema.string(),
      description: 'Top 3-4 prioritized negotiation action items.',
    }),
    highRiskClauses: Schema.array({
      items: Schema.object({
        properties: {
          clauseTitle: Schema.string(),
          severity: Schema.enumString({
            enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
          }),
          sectionRef: Schema.string(),
          riskExplanation: Schema.string(),
          counterOffer: Schema.string({
            description: 'Paste-ready counter-offer language reusing [NAME_1] and [NAME_2] tokens.',
          }),
        },
      }),
    }),
  },
});

export function createCloudAuditModel(): GenerativeModel | null {
  const ai = getCloudAI();
  if (!ai) return null;

  return getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_IN_CLOUD,
    inCloudParams: {
      model: CLOUD_MODEL_NAME,
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: cloudAuditResponseSchema,
      },
    },
  });
}

export async function checkNanoAvailability(): Promise<NanoAvailabilityState> {
  if (typeof globalThis === 'undefined') return 'unavailable';
  const lm = (globalThis as unknown as { LanguageModel?: LanguageModelGlobal })
    .LanguageModel;
  if (!lm?.availability) {
    return 'unavailable';
  }

  try {
    const status = await lm.availability({
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    });

    if (status === 'available' || status === 'readily') return 'available';
    if (status === 'downloadable' || status === 'after-download') {
      return 'downloadable';
    }
    if (status === 'downloading') return 'downloading';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}
