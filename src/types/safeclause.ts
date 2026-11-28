export type EntitySource = 'gemini-nano' | 'regex';

export type EntityCategory =
  | 'NAME'
  | 'EMAIL'
  | 'PHONE'
  | 'BANK_ACCOUNT'
  | 'ID_NUMBER';

export type NanoAvailabilityState =
  | 'checking'
  | 'available'
  | 'downloadable'
  | 'downloading'
  | 'unavailable';

export type InferenceState =
  | 'IDLE'
  | 'RUNNING_ON_DEVICE'
  | 'RUNNING_IN_CLOUD';

export interface RedactionSpan {
  start: number;
  end: number;
  token: string;
  original: string;
  category: EntityCategory;
  source: EntitySource;
}

export interface RedactedSegment {
  text: string;
  isToken: boolean;
  token?: string;
  category?: EntityCategory;
  source?: EntitySource;
}

export interface ScrubResult {
  redactedText: string;
  segments: RedactedSegment[];
  spans: RedactionSpan[];
  triageBullets: string[];
  triageSource: 'on-device' | 'local-fallback';
  nanoEntitiesCount: number;
  regexEntitiesCount: number;
  partyMap: Record<string, string>;
  durationMs: number;
}

export type ClauseSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface HighRiskClause {
  clauseTitle: string;
  severity: ClauseSeverity;
  sectionRef: string;
  riskExplanation: string;
  counterOffer: string;
}

export interface CloudAuditResult {
  riskScore: number;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  executiveSummary: string;
  topPriorities: string[];
  highRiskClauses: HighRiskClause[];
  bytesSent: number;
  inferenceSource: string;
  modelName: string;
  durationMs: number;
}

export interface TelemetryEntry {
  id: string;
  timestamp: string;
  stage: 'STAGE_1_LOCAL' | 'STAGE_2_CLOUD';
  inferenceSource: string;
  bytesSent: number;
  note: string;
}

export interface SampleDocument {
  id: string;
  label: string;
  subtitle: string;
  content: string;
}
