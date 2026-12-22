import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  type AnalysisResult,
  type DocumentDomain,
} from './types.ts';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateUploadFile(file: {
  type: string;
  size: number;
  name: string;
}): FileValidationResult {
  if (!file) {
    return { valid: false, error: 'Please select a document to analyze.' };
  }

  const normalizedType = normalizeMimeType(file.type, file.name);
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(normalizedType)) {
    return {
      valid: false,
      error: 'Please upload a PDF or an image (JPG, PNG, WebP, or HEIC).',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'This file appears to be empty. Please choose another document.',
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      valid: false,
      error: `This file is ${formatFileSize(file.size)}. Please upload a file under 10 MB.`,
    };
  }

  return { valid: true };
}

export function normalizeMimeType(mimeType: string, fileName = ''): string {
  const lower = (mimeType || '').trim().toLowerCase();
  if (lower === 'image/jpg') return 'image/jpeg';
  if (lower && (ALLOWED_MIME_TYPES as readonly string[]).includes(lower)) {
    return lower;
  }

  const ext = fileName.trim().toLowerCase().split('.').pop() ?? '';
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'pdf':
      return 'application/pdf';
    default:
      return lower;
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function extractBase64Payload(dataUrl: string): string {
  const trimmed = dataUrl.trim();
  const commaIdx = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && commaIdx !== -1) {
    return trimmed.slice(commaIdx + 1);
  }
  return trimmed;
}

export function estimateDecodedBase64Bytes(base64: string): number {
  const clean = base64.replace(/\s+/g, '');
  if (!clean) return 0;
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

export function isValidBase64(value: string): boolean {
  const clean = value.replace(/\s+/g, '');
  if (!clean || clean.length % 4 !== 0) return false;
  return /^[A-Za-z0-9+/]+={0,2}$/.test(clean);
}

export function formatNegotiationCopyText(
  subject: string,
  body: string
): string {
  const cleanSubject = subject.trim();
  const cleanBody = body.trim();
  if (!cleanSubject) return cleanBody;
  return `Subject: ${cleanSubject}\n\n${cleanBody}`;
}

export function formatAllDoctorQuestions(questions: readonly string[]): string {
  return questions
    .map((q, idx) => `${idx + 1}. ${q.trim()}`)
    .filter((line) => line.length > 3)
    .join('\n');
}

export function formatMedicationScheduleText(result: AnalysisResult): string {
  const meds = result.medicalBridge?.medications ?? [];
  if (meds.length === 0) return '';
  return meds
    .map(
      (m) =>
        `${m.medication} (${m.dosage}) — Morning: ${m.morning} | Afternoon: ${m.afternoon} | Night: ${m.night}${
          m.duration ? ` | Duration: ${m.duration}` : ''
        }${m.instructions ? `\nNote: ${m.instructions}` : ''}`
    )
    .join('\n\n');
}

export function countTotalInsights(result: AnalysisResult): {
  critical: number;
  watch: number;
  normal: number;
  total: number;
} {
  const critical = result.criticalAlerts.length;
  const watch = result.watchItems.length;
  const normal = result.normalItems.length;
  return { critical, watch, normal, total: critical + watch + normal };
}

export function getDomainFallbackLabel(domain: DocumentDomain): string {
  switch (domain) {
    case 'MEDICAL':
      return 'Medical Report';
    case 'LEGAL':
      return 'Legal Contract';
    default:
      return 'Document Summary';
  }
}

export function sanitizeDisplayFilename(name: string): string {
  const trimmed = (name || 'Document').trim();
  const withoutPath = trimmed.split(/[/\\]/).pop() ?? 'Document';
  return withoutPath.slice(0, 120) || 'Document';
}

export interface LabMarkerGeometry {
  trackMin: number;
  trackMax: number;
  normalStartPct: number;
  normalWidthPct: number;
  markerPct: number;
}

export function computeLabMarkerGeometry(marker: {
  value: number;
  referenceMin: number;
  referenceMax: number;
}): LabMarkerGeometry {
  const refMin = Math.min(marker.referenceMin, marker.referenceMax);
  const refMax = Math.max(marker.referenceMin, marker.referenceMax);
  const refSpan = Math.max(refMax - refMin, Math.abs(refMax) * 0.25, 1);

  const padLow = refSpan * 0.45;
  const padHigh = refSpan * 0.55;
  const rawMin = Math.min(refMin - padLow, marker.value - refSpan * 0.15);
  const rawMax = Math.max(refMax + padHigh, marker.value + refSpan * 0.15);

  const trackMin = refMin >= 0 ? Math.max(0, rawMin) : rawMin;
  const trackMax = Math.max(rawMax, trackMin + 1);
  const totalSpan = trackMax - trackMin;

  const clampPct = (val: number, min = 0, max = 100) =>
    Math.min(max, Math.max(min, val));

  const normalStartPct = clampPct(((refMin - trackMin) / totalSpan) * 100);
  const normalEndPct = clampPct(((refMax - trackMin) / totalSpan) * 100);
  const normalWidthPct = Math.max(8, normalEndPct - normalStartPct);
  const markerPct = clampPct(((marker.value - trackMin) / totalSpan) * 100, 3, 97);

  return {
    trackMin,
    trackMax,
    normalStartPct: Math.round(normalStartPct * 10) / 10,
    normalWidthPct: Math.round(normalWidthPct * 10) / 10,
    markerPct: Math.round(markerPct * 10) / 10,
  };
}

export function validatePastedText(text: string): FileValidationResult {
  const trimmed = (text || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Please paste your document text before analyzing.' };
  }
  if (trimmed.length < 20) {
    return {
      valid: false,
      error: 'Please paste a bit more text (at least 20 characters) for an accurate breakdown.',
    };
  }
  if (trimmed.length > 50000) {
    return {
      valid: false,
      error: 'Text is too long. Please keep pasted documents under 50,000 characters.',
    };
  }
  return { valid: true };
}

export function getSpeechLocale(language: AnalysisResult['language']): string {
  switch (language) {
    case 'ta':
      return 'ta-IN';
    case 'hi':
      return 'hi-IN';
    case 'es':
      return 'es-ES';
    default:
      return 'en-US';
  }
}

export function buildSpeechSummaryText(result: AnalysisResult): string {
  const parts: string[] = [
    result.documentTitle,
    result.bottomLine,
    result.riskLabel + (result.riskReason ? `. ${result.riskReason}` : ''),
  ];
  if (result.criticalAlerts.length > 0) {
    parts.push(result.criticalAlerts.map((item) => `${item.title}. ${item.detail}`).join(' '));
  }
  if (result.medicalBridge?.followUpSummary) {
    parts.push(result.medicalBridge.followUpSummary);
  }
  return parts.filter(Boolean).join('. ');
}

