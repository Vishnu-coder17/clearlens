import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpeechSummaryText,
  computeLabMarkerGeometry,
  countTotalInsights,
  estimateDecodedBase64Bytes,
  extractBase64Payload,
  formatAllDoctorQuestions,
  formatFileSize,
  formatMedicationScheduleText,
  formatNegotiationCopyText,
  getSpeechLocale,
  isValidBase64,
  normalizeMimeType,
  sanitizeDisplayFilename,
  validatePastedText,
  validateUploadFile,
} from './helpers.ts';
import { isValidLanguageCode, validateAndNormalizeAnalysis } from './schema.ts';
import { SAMPLE_DOCUMENTS } from './samples.ts';
import { MAX_FILE_BYTES } from './types.ts';

test('validateUploadFile accepts valid PDF and image types within size limit', () => {
  assert.deepEqual(
    validateUploadFile({ type: 'application/pdf', size: 1024 * 500, name: 'lab-report.pdf' }),
    { valid: true }
  );
  assert.deepEqual(
    validateUploadFile({ type: 'image/jpeg', size: 1024 * 1200, name: 'rx-photo.jpg' }),
    { valid: true }
  );
  assert.deepEqual(
    validateUploadFile({ type: '', size: 4200, name: 'scan.png' }),
    { valid: true }
  );
});

test('validateUploadFile rejects unsupported formats, empty files, and oversized files', () => {
  const exe = validateUploadFile({ type: 'application/x-msdownload', size: 2000, name: 'bad.exe' });
  assert.equal(exe.valid, false);
  assert.match(exe.error ?? '', /PDF or an image/i);

  const empty = validateUploadFile({ type: 'application/pdf', size: 0, name: 'empty.pdf' });
  assert.equal(empty.valid, false);

  const oversized = validateUploadFile({
    type: 'application/pdf',
    size: MAX_FILE_BYTES + 1,
    name: 'huge.pdf',
  });
  assert.equal(oversized.valid, false);
  assert.match(oversized.error ?? '', /10 MB/i);
});

test('normalizeMimeType maps image/jpg and file extensions accurately', () => {
  assert.equal(normalizeMimeType('image/jpg', 'photo.jpg'), 'image/jpeg');
  assert.equal(normalizeMimeType('', 'document.PDF'), 'application/pdf');
  assert.equal(normalizeMimeType('application/octet-stream', 'snap.webp'), 'image/webp');
});

test('base64 helpers strip data URL prefixes, validate encoding, and estimate decoded size', () => {
  const sample = 'data:image/png;base64,SGVsbG8gd29ybGQ=';
  const payload = extractBase64Payload(sample);
  assert.equal(payload, 'SGVsbG8gd29ybGQ=');
  assert.equal(isValidBase64(payload), true);
  assert.equal(estimateDecodedBase64Bytes(payload), 11);
  assert.equal(isValidBase64('not-valid-base64!'), false);
});

test('formatFileSize displays B, KB, and MB clearly', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB');
});

test('isValidLanguageCode accepts supported language codes only', () => {
  assert.equal(isValidLanguageCode('en'), true);
  assert.equal(isValidLanguageCode('ta'), true);
  assert.equal(isValidLanguageCode('hi'), true);
  assert.equal(isValidLanguageCode('es'), true);
  assert.equal(isValidLanguageCode('fr'), false);
});

test('validateAndNormalizeAnalysis preserves medical bridge data and handles defaults safely', () => {
  const result = validateAndNormalizeAnalysis(
    {
      domain: 'medical',
      categoryLabel: 'Medical Report',
      documentTitle: 'Lab & Prescription',
      bottomLine: 'Your blood sugar and LDL cholesterol are above target.',
      riskLevel: 'high',
      riskLabel: 'High Attention Needed',
      riskReason: 'Two fasting lab values are elevated.',
      criticalAlerts: [
        {
          title: 'Elevated HbA1c',
          detail: 'Average blood sugar is above the normal range.',
          sourceQuote: 'HbA1c: 7.4%',
        },
      ],
      watchItems: [
        {
          title: 'Take Metformin with food',
          detail: 'Helps avoid stomach upset.',
          sourceQuote: '1-0-1 PO pc',
        },
      ],
      normalItems: [],
      medicalBridge: {
        medications: [
          {
            medication: 'Metformin',
            dosage: '500 mg',
            morning: '1 tab',
            afternoon: '',
            night: '1 tab',
            instructions: 'Take after meals.',
            duration: 'Ongoing',
          },
        ],
        doctorQuestions: [
          'Should my Metformin dose be adjusted?',
          'How soon should I repeat HbA1c?',
          'Is a statin change needed for LDL?',
        ],
        followUpSummary: 'Repeat labs in 12 weeks.',
      },
      legalBridge: {
        clauses: [],
        negotiationTemplate: { subject: '', recipientRole: '', body: '' },
      },
      disclaimer: '',
    },
    'en'
  );

  assert.equal(result.domain, 'MEDICAL');
  assert.equal(result.riskLevel, 'HIGH');
  assert.equal(result.medicalBridge?.medications[0]?.afternoon, '—');
  assert.equal(result.legalBridge, null);
  assert.deepEqual(countTotalInsights(result), {
    critical: 1,
    watch: 1,
    normal: 0,
    total: 2,
  });

  const medText = formatMedicationScheduleText(result);
  assert.match(medText, /Metformin \(500 mg\)/);
  assert.match(formatAllDoctorQuestions(result.medicalBridge!.doctorQuestions), /^1\. /);
});

test('formatNegotiationCopyText formats subject and body cleanly', () => {
  assert.equal(
    formatNegotiationCopyText('Lease Clarification', 'Hello, could we clarify section 3?'),
    'Subject: Lease Clarification\n\nHello, could we clarify section 3?'
  );
  assert.equal(formatNegotiationCopyText('', 'Just body text.'), 'Just body text.');
});

test('sanitizeDisplayFilename strips path segments and caps length', () => {
  assert.equal(sanitizeDisplayFilename('C:\\fakepath\\scan.pdf'), 'scan.pdf');
  assert.equal(sanitizeDisplayFilename('/tmp/dir/report.png'), 'report.png');
  assert.equal(sanitizeDisplayFilename(''), 'Document');
});

test('SAMPLE_DOCUMENTS contains realistic medical and legal entries', () => {
  assert.equal(SAMPLE_DOCUMENTS.length, 2);
  assert.equal(SAMPLE_DOCUMENTS[0]?.domain, 'MEDICAL');
  assert.equal(SAMPLE_DOCUMENTS[1]?.domain, 'LEGAL');
  assert.ok(SAMPLE_DOCUMENTS[0]!.content.includes('HbA1c'));
  assert.ok(SAMPLE_DOCUMENTS[1]!.content.includes('Automatic Renewal'));
});

test('computeLabMarkerGeometry clamps extreme values and computes normal zone bounds', () => {
  const normal = computeLabMarkerGeometry({ value: 85, referenceMin: 70, referenceMax: 99 });
  assert.ok(normal.markerPct >= normal.normalStartPct);
  assert.ok(normal.markerPct <= normal.normalStartPct + normal.normalWidthPct);

  const high = computeLabMarkerGeometry({ value: 300, referenceMin: 70, referenceMax: 99 });
  assert.ok(high.markerPct > high.normalStartPct + high.normalWidthPct);
  assert.ok(high.markerPct <= 97);

  const low = computeLabMarkerGeometry({ value: 1, referenceMin: 70, referenceMax: 99 });
  assert.ok(low.markerPct >= 3);
  assert.ok(low.markerPct < low.normalStartPct);
});

test('validatePastedText enforces non-empty minimum and maximum lengths', () => {
  assert.equal(validatePastedText('').valid, false);
  assert.equal(validatePastedText('short text').valid, false);
  assert.equal(
    validatePastedText('HbA1c 7.4% elevated fasting glucose 158 mg/dL').valid,
    true
  );
  assert.equal(validatePastedText('a'.repeat(50001)).valid, false);
});

test('getSpeechLocale and buildSpeechSummaryText support all four languages', () => {
  assert.equal(getSpeechLocale('en'), 'en-US');
  assert.equal(getSpeechLocale('ta'), 'ta-IN');
  assert.equal(getSpeechLocale('hi'), 'hi-IN');
  assert.equal(getSpeechLocale('es'), 'es-ES');

  const parsed = validateAndNormalizeAnalysis(
    {
      domain: 'MEDICAL',
      categoryLabel: 'Lab Report',
      documentTitle: 'Annual Panel',
      bottomLine: 'Your cholesterol is slightly high.',
      riskLevel: 'MODERATE',
      riskLabel: 'Moderate Attention',
      riskReason: 'LDL exceeds optimal range.',
      criticalAlerts: [
        { title: 'High LDL', detail: 'LDL is 162 mg/dL.', sourceQuote: 'LDL: 162' },
      ],
      watchItems: [],
      normalItems: [],
      medicalBridge: {
        labMarkers: [
          {
            name: 'LDL Cholesterol',
            value: 162,
            unit: 'mg/dL',
            referenceMin: 0,
            referenceMax: 100,
            displayRange: '<100 mg/dL',
            status: 'HIGH',
            plainNote: 'Above optimal level.',
          },
        ],
        medications: [],
        doctorQuestions: [],
        followUpSummary: 'Repeat in 12 weeks.',
      },
      legalBridge: {
        clauses: [],
        negotiationTemplate: { subject: '', recipientRole: '', body: '' },
      },
      disclaimer: 'Educational only.',
    },
    'en'
  );

  assert.equal(parsed.medicalBridge?.labMarkers.length, 1);
  assert.equal(parsed.medicalBridge?.labMarkers[0]?.status, 'HIGH');
  const speech = buildSpeechSummaryText(parsed);
  assert.match(speech, /Annual Panel/);
  assert.match(speech, /High LDL/);
  assert.match(speech, /Repeat in 12 weeks/);
});

