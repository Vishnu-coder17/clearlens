export type DocumentDomain = 'MEDICAL' | 'LEGAL' | 'OTHER';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH';

export type LanguageCode = 'en' | 'ta' | 'hi' | 'es';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  shortLabel: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', shortLabel: 'English' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', shortLabel: 'தமிழ் / Tamil' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', shortLabel: 'हिन्दी / Hindi' },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', shortLabel: 'Español / Spanish' },
] as const;

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
] as const;

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const MAX_TEXT_LENGTH = 50000;

export interface InsightItem {
  title: string;
  detail: string;
  sourceQuote: string;
}

export interface MedicationScheduleItem {
  medication: string;
  dosage: string;
  morning: string;
  afternoon: string;
  night: string;
  instructions: string;
  duration: string;
}

export interface ClauseTranslationItem {
  clauseTitle: string;
  originalJargon: string;
  plainMeaning: string;
  impactLevel: RiskLevel;
}

export interface NegotiationTemplate {
  subject: string;
  recipientRole: string;
  body: string;
}

export type LabMarkerStatus = 'LOW' | 'NORMAL' | 'BORDERLINE' | 'HIGH';

export interface LabMarkerItem {
  name: string;
  value: number;
  unit: string;
  referenceMin: number;
  referenceMax: number;
  displayRange: string;
  status: LabMarkerStatus;
  plainNote: string;
}

export interface MedicalBridge {
  labMarkers: LabMarkerItem[];
  medications: MedicationScheduleItem[];
  doctorQuestions: string[];
  followUpSummary: string;
}

export interface LegalBridge {
  clauses: ClauseTranslationItem[];
  negotiationTemplate: NegotiationTemplate;
}

export interface AnalysisResult {
  domain: DocumentDomain;
  categoryLabel: string;
  documentTitle: string;
  bottomLine: string;
  riskLevel: RiskLevel;
  riskLabel: string;
  riskReason: string;
  criticalAlerts: InsightItem[];
  watchItems: InsightItem[];
  normalItems: InsightItem[];
  medicalBridge: MedicalBridge | null;
  legalBridge: LegalBridge | null;
  disclaimer: string;
  language: LanguageCode;
}

export interface SampleDocument {
  id: 'medical-sample' | 'legal-sample';
  domain: DocumentDomain;
  title: string;
  subtitle: string;
  badgeText: string;
  description: string;
  content: string;
}

export interface DocumentSourceMeta {
  kind: 'file' | 'sample' | 'camera' | 'paste';
  name: string;
  mimeType: string;
  sizeBytes?: number;
  previewText?: string;
  previewUrl?: string;
}

export type AnalyzeRequestPayload =
  | {
      mode: 'file';
      mimeType: string;
      base64Data: string;
      fileName?: string;
      language: LanguageCode;
    }
  | {
      mode: 'text';
      text: string;
      documentLabel?: string;
      language: LanguageCode;
    };

export interface TranslateRequestPayload {
  analysis: AnalysisResult;
  targetLanguage: LanguageCode;
}
