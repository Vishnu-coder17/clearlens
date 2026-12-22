import type {
  AnalysisResult,
  ClauseTranslationItem,
  DocumentDomain,
  InsightItem,
  LabMarkerItem,
  LabMarkerStatus,
  LanguageCode,
  LegalBridge,
  MedicalBridge,
  MedicationScheduleItem,
  RiskLevel,
} from './types.ts';

const VALID_LAB_STATUSES: readonly LabMarkerStatus[] = ['LOW', 'NORMAL', 'BORDERLINE', 'HIGH'];

const VALID_DOMAINS: readonly DocumentDomain[] = ['MEDICAL', 'LEGAL', 'OTHER'];
const VALID_RISKS: readonly RiskLevel[] = ['LOW', 'MODERATE', 'HIGH'];
const VALID_LANGUAGES: readonly LanguageCode[] = ['en', 'ta', 'hi', 'es'];

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  es: 'Spanish (Español)',
};

const insightArraySchema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: 'Short plain-language headline (4-10 words).',
      },
      detail: {
        type: 'string',
        description: 'Clear 1-3 sentence explanation in everyday words explaining why this matters.',
      },
      sourceQuote: {
        type: 'string',
        description: 'Short exact snippet, lab marker value, or clause phrase from the document (empty string if not applicable).',
      },
    },
    required: ['title', 'detail', 'sourceQuote'],
  },
};

export const CLEARLENS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    domain: {
      type: 'string',
      enum: ['MEDICAL', 'LEGAL', 'OTHER'],
      description: 'Detected domain of the uploaded document.',
    },
    categoryLabel: {
      type: 'string',
      description: 'Short human label in the target language, e.g., "Medical Report", "Prescription", "Rental Agreement", "Employment Offer", or "General Document".',
    },
    documentTitle: {
      type: 'string',
      description: 'Concise title describing the document in the target language.',
    },
    bottomLine: {
      type: 'string',
      description: 'Single plain-language sentence summarizing the single most important takeaway for the reader.',
    },
    riskLevel: {
      type: 'string',
      enum: ['LOW', 'MODERATE', 'HIGH'],
      description: 'LOW for routine/standard, MODERATE for items needing clarification or follow-up, HIGH for urgent red flags, abnormal values, or costly traps.',
    },
    riskLabel: {
      type: 'string',
      description: 'Human-readable risk label in the target language (e.g., "Low Complexity", "Moderate Attention", "High Attention Needed").',
    },
    riskReason: {
      type: 'string',
      description: 'Brief 1-sentence reason explaining the risk level in the target language.',
    },
    criticalAlerts: {
      ...insightArraySchema,
      description: 'Critical red flags: out-of-range lab values, urgent warnings, drug interactions, hidden penalties, auto-renewals, or waived rights.',
    },
    watchItems: {
      ...insightArraySchema,
      description: 'Things to watch or clarify: side effects, food timing, follow-up timelines, notice periods, deposits, ambiguous terms.',
    },
    normalItems: {
      ...insightArraySchema,
      description: 'Reassuring standard/normal items explained simply.',
    },
    medicalBridge: {
      type: 'object',
      description: 'Populate thoroughly when domain is MEDICAL; otherwise leave empty arrays and empty strings.',
      properties: {
        labMarkers: {
          type: 'array',
          description: 'Numeric laboratory test results that have a clear numeric value and reference range (e.g., HbA1c, Fasting Glucose, LDL, Hemoglobin, Creatinine, Potassium, TSH). Empty array if no numeric lab results appear.',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Short test name, e.g., "HbA1c" or "LDL Cholesterol".' },
              value: { type: 'number', description: 'Numeric result value.' },
              unit: { type: 'string', description: 'e.g., "%", "mg/dL", "g/dL", "mmol/L".' },
              referenceMin: { type: 'number', description: 'Lower bound of the normal range (use 0 if the reference is only an upper bound like <100).' },
              referenceMax: { type: 'number', description: 'Upper bound of the normal range (use a sensible high ceiling like 150 if reference is only a lower bound like >40).' },
              displayRange: { type: 'string', description: 'Human-readable normal range exactly as printed, e.g., "<5.7%" or "70–99 mg/dL".' },
              status: { type: 'string', enum: ['LOW', 'NORMAL', 'BORDERLINE', 'HIGH'] },
              plainNote: { type: 'string', description: 'Short 1-sentence plain-language note explaining what this result means.' },
            },
            required: ['name', 'value', 'unit', 'referenceMin', 'referenceMax', 'displayRange', 'status', 'plainNote'],
          },
        },
        medications: {
          type: 'array',
          description: 'Daily schedule rows for any prescribed medicines. Empty array if no medications are present.',
          items: {
            type: 'object',
            properties: {
              medication: { type: 'string' },
              dosage: { type: 'string' },
              morning: { type: 'string', description: 'e.g., "1 tab (after breakfast)" or "—"' },
              afternoon: { type: 'string', description: 'e.g., "1 tab (after lunch)" or "—"' },
              night: { type: 'string', description: 'e.g., "1 tab (after dinner)" or "—"' },
              instructions: { type: 'string', description: 'Plain-language timing, food, or safety tip.' },
              duration: { type: 'string', description: 'e.g., "5 days" or "Ongoing"' },
            },
            required: ['medication', 'dosage', 'morning', 'afternoon', 'night', 'instructions', 'duration'],
          },
        },
        doctorQuestions: {
          type: 'array',
          description: 'Exactly 3 specific, practical, empathetic questions the patient can ask their doctor or pharmacist about this document.',
          items: { type: 'string' },
        },
        followUpSummary: {
          type: 'string',
          description: 'Brief plain-language note about recommended follow-up timing or tests.',
        },
      },
      required: ['labMarkers', 'medications', 'doctorQuestions', 'followUpSummary'],
    },
    legalBridge: {
      type: 'object',
      description: 'Populate thoroughly when domain is LEGAL (or OTHER if contractual/financial); otherwise leave empty arrays and empty strings.',
      properties: {
        clauses: {
          type: 'array',
          description: '2-5 key jargon clauses compared side-by-side in original wording vs. plain everyday meaning.',
          items: {
            type: 'object',
            properties: {
              clauseTitle: { type: 'string' },
              originalJargon: { type: 'string', description: 'Exact or faithful excerpt of the dense legal/financial phrasing.' },
              plainMeaning: { type: 'string', description: 'Everyday explanation of what it actually means in practice.' },
              impactLevel: { type: 'string', enum: ['LOW', 'MODERATE', 'HIGH'] },
            },
            required: ['clauseTitle', 'originalJargon', 'plainMeaning', 'impactLevel'],
          },
        },
        negotiationTemplate: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            recipientRole: { type: 'string', description: 'e.g., "Landlord / Property Manager", "HR / Hiring Team", or "Bank Representative"' },
            body: { type: 'string', description: 'Polite, firm, ready-to-send email/message asking to clarify or adjust the key concerning clauses.' },
          },
          required: ['subject', 'recipientRole', 'body'],
        },
      },
      required: ['clauses', 'negotiationTemplate'],
    },
    disclaimer: {
      type: 'string',
      description: 'A calm, non-intrusive 1-sentence disclaimer in the target language reminding the reader this is educational plain-language guidance, not professional medical or legal advice.',
    },
  },
  required: [
    'domain',
    'categoryLabel',
    'documentTitle',
    'bottomLine',
    'riskLevel',
    'riskLabel',
    'riskReason',
    'criticalAlerts',
    'watchItems',
    'normalItems',
    'medicalBridge',
    'legalBridge',
    'disclaimer',
  ],
};

export function isValidLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (VALID_LANGUAGES as readonly string[]).includes(value);
}

export function buildAnalysisSystemInstruction(language: LanguageCode): string {
  const targetLang = LANGUAGE_NAMES[language];
  return [
    'You are ClearLens, a calm, precise, trustworthy document translation bridge.',
    'Your job is to read complex medical documents (prescriptions, lab reports, discharge summaries) and legal or financial documents (leases, loan terms, offer letters, terms of service) and translate them into crystal-clear everyday language.',
    `Write EVERY human-readable field (categoryLabel, documentTitle, bottomLine, riskLabel, riskReason, insight titles and details, medication instructions, doctor questions, plainMeaning, negotiationTemplate, disclaimer) in ${targetLang}.`,
    'Keep exact original quotes in sourceQuote and originalJargon faithful to the source text (even when explaining them in another language), and keep drug brand/generic names recognizable while translating dosage directions clearly.',
    'Rules:',
    '1. Detect the domain accurately: MEDICAL (clinical, lab, prescription, hospital), LEGAL (contracts, leases, employment offers, loans, insurance, terms of service), or OTHER.',
    '2. Never invent facts, lab values, dosages, or clauses that do not exist in the document. If handwritten text is partially unclear, explicitly flag it inside watchItems so the reader verifies with a professional.',
    '3. Keep bottomLine to ONE clear, helpful sentence with no jargon.',
    '4. For riskLevel: use HIGH if there are critical abnormal values, urgent interactions, auto-renewal traps, waived rights, or steep hidden penalties; MODERATE if there are notable items requiring clarification or follow-up; LOW only if routine and reassuring.',
    '5. If MEDICAL, fill medicalBridge completely: extract numeric lab results with reference ranges into labMarkers (so visual range bars can be plotted accurately), extract every medicine into the daily Morning / Afternoon / Night table (use "—" when not taken in that slot), and write exactly 3 smart, specific questions to ask the doctor. Leave legalBridge empty.',
    '6. If LEGAL (or contractual OTHER), fill legalBridge completely: extract 2 to 5 key jargon clauses with Original Jargon vs. Plain Meaning, plus a practical, polite 1-click negotiation/clarification message. Leave medicalBridge empty.',
    '7. Maintain a calm, supportive, objective tone without alarmism.',
    '8. Output strictly valid JSON conforming to the provided schema.',
  ].join('\n');
}

export function buildTranslationSystemInstruction(targetLanguage: LanguageCode): string {
  const langName = LANGUAGE_NAMES[targetLanguage];
  return [
    `You are ClearLens, a faithful medical and legal plain-language translator.`,
    `Translate the provided structured JSON analysis accurately into natural, everyday ${langName}.`,
    'Rules:',
    '1. Preserve domain, riskLevel, impactLevel, and exact array lengths and structure.',
    '2. Preserve exact drug names, dosages, numeric lab values, percentages, dates, and dollar amounts unchanged (only translate surrounding explanatory words like "after breakfast", "Ongoing", or "5 days").',
    '3. Keep sourceQuote and originalJargon accurate to the original document wording; you may add a brief parenthetical gloss only if helpful.',
    '4. Translate categoryLabel, documentTitle, bottomLine, riskLabel, riskReason, all insight titles/details, medication instructions/timing slots, doctorQuestions, followUpSummary, clauseTitle, plainMeaning, negotiationTemplate (subject, recipientRole, body), and disclaimer into natural, empathetic, clear ' + langName + '.',
    '5. Output strictly valid JSON matching the exact schema.',
  ].join('\n');
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function sanitizeInsights(raw: unknown): InsightItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const title = asString(obj.title);
      const detail = asString(obj.detail);
      if (!title || !detail) return null;
      return {
        title,
        detail,
        sourceQuote: asString(obj.sourceQuote),
      };
    })
    .filter((item): item is InsightItem => item !== null);
}

function sanitizeLabMarkers(raw: unknown): LabMarkerItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): LabMarkerItem | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const name = asString(obj.name);
      const value = typeof obj.value === 'number' && Number.isFinite(obj.value) ? obj.value : NaN;
      const referenceMin =
        typeof obj.referenceMin === 'number' && Number.isFinite(obj.referenceMin)
          ? obj.referenceMin
          : NaN;
      const referenceMax =
        typeof obj.referenceMax === 'number' && Number.isFinite(obj.referenceMax)
          ? obj.referenceMax
          : NaN;
      if (!name || Number.isNaN(value) || Number.isNaN(referenceMin) || Number.isNaN(referenceMax)) {
        return null;
      }
      const rawStatus = asString(obj.status).toUpperCase();
      const status: LabMarkerStatus = (VALID_LAB_STATUSES as readonly string[]).includes(rawStatus)
        ? (rawStatus as LabMarkerStatus)
        : value > referenceMax
          ? 'HIGH'
          : value < referenceMin
            ? 'LOW'
            : 'NORMAL';
      return {
        name,
        value,
        unit: asString(obj.unit),
        referenceMin: Math.min(referenceMin, referenceMax),
        referenceMax: Math.max(referenceMin, referenceMax),
        displayRange: asString(obj.displayRange, `${referenceMin}–${referenceMax}`),
        status,
        plainNote: asString(obj.plainNote),
      };
    })
    .filter((item): item is LabMarkerItem => item !== null)
    .slice(0, 12);
}

function sanitizeMedications(raw: unknown): MedicationScheduleItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const medication = asString(obj.medication);
      if (!medication) return null;
      return {
        medication,
        dosage: asString(obj.dosage, 'As directed'),
        morning: asString(obj.morning, '—') || '—',
        afternoon: asString(obj.afternoon, '—') || '—',
        night: asString(obj.night, '—') || '—',
        instructions: asString(obj.instructions),
        duration: asString(obj.duration, 'Check label'),
      };
    })
    .filter((item): item is MedicationScheduleItem => item !== null);
}

function sanitizeClauses(raw: unknown): ClauseTranslationItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const originalJargon = asString(obj.originalJargon);
      const plainMeaning = asString(obj.plainMeaning);
      if (!originalJargon && !plainMeaning) return null;
      const rawImpact = asString(obj.impactLevel).toUpperCase();
      const impactLevel: RiskLevel = (VALID_RISKS as readonly string[]).includes(rawImpact)
        ? (rawImpact as RiskLevel)
        : 'MODERATE';
      return {
        clauseTitle: asString(obj.clauseTitle, 'Key Clause'),
        originalJargon,
        plainMeaning,
        impactLevel,
      };
    })
    .filter((item): item is ClauseTranslationItem => item !== null);
}

export function validateAndNormalizeAnalysis(
  raw: unknown,
  language: LanguageCode
): AnalysisResult {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Analysis response was not a valid JSON object.');
  }

  const obj = raw as Record<string, unknown>;
  const rawDomain = asString(obj.domain).toUpperCase();
  const domain: DocumentDomain = (VALID_DOMAINS as readonly string[]).includes(rawDomain)
    ? (rawDomain as DocumentDomain)
    : 'OTHER';

  const rawRisk = asString(obj.riskLevel).toUpperCase();
  const riskLevel: RiskLevel = (VALID_RISKS as readonly string[]).includes(rawRisk)
    ? (rawRisk as RiskLevel)
    : 'MODERATE';

  const defaultCategory =
    domain === 'MEDICAL'
      ? 'Medical Report'
      : domain === 'LEGAL'
        ? 'Legal Contract'
        : 'Document Summary';

  const defaultRiskLabel =
    riskLevel === 'HIGH'
      ? 'High Attention Needed'
      : riskLevel === 'MODERATE'
        ? 'Moderate Attention'
        : 'Low Complexity';

  const defaultDisclaimer =
    'ClearLens provides plain-language translations for educational purposes and is not a substitute for professional medical or legal advice.';

  let medicalBridge: MedicalBridge | null = null;
  if (obj.medicalBridge && typeof obj.medicalBridge === 'object') {
    const mb = obj.medicalBridge as Record<string, unknown>;
    const labMarkers = sanitizeLabMarkers(mb.labMarkers);
    const medications = sanitizeMedications(mb.medications);
    const doctorQuestions = Array.isArray(mb.doctorQuestions)
      ? mb.doctorQuestions.map((q) => asString(q)).filter(Boolean).slice(0, 5)
      : [];
    const followUpSummary = asString(mb.followUpSummary);
    if (
      domain === 'MEDICAL' ||
      labMarkers.length > 0 ||
      medications.length > 0 ||
      doctorQuestions.length > 0
    ) {
      medicalBridge = {
        labMarkers,
        medications,
        doctorQuestions,
        followUpSummary,
      };
    }
  }

  let legalBridge: LegalBridge | null = null;
  if (obj.legalBridge && typeof obj.legalBridge === 'object') {
    const lb = obj.legalBridge as Record<string, unknown>;
    const clauses = sanitizeClauses(lb.clauses);
    const ntRaw =
      lb.negotiationTemplate && typeof lb.negotiationTemplate === 'object'
        ? (lb.negotiationTemplate as Record<string, unknown>)
        : {};
    const subject = asString(ntRaw.subject);
    const body = asString(ntRaw.body);
    const recipientRole = asString(ntRaw.recipientRole, 'Recipient');
    if (domain === 'LEGAL' || clauses.length > 0 || body.length > 0) {
      legalBridge = {
        clauses,
        negotiationTemplate: {
          subject,
          recipientRole,
          body,
        },
      };
    }
  }

  const bottomLine = asString(obj.bottomLine);
  if (!bottomLine) {
    throw new Error('Analysis response was missing the bottom-line summary.');
  }

  return {
    domain,
    categoryLabel: asString(obj.categoryLabel, defaultCategory),
    documentTitle: asString(obj.documentTitle, defaultCategory),
    bottomLine,
    riskLevel,
    riskLabel: asString(obj.riskLabel, defaultRiskLabel),
    riskReason: asString(obj.riskReason),
    criticalAlerts: sanitizeInsights(obj.criticalAlerts),
    watchItems: sanitizeInsights(obj.watchItems),
    normalItems: sanitizeInsights(obj.normalItems),
    medicalBridge,
    legalBridge,
    disclaimer: asString(obj.disclaimer, defaultDisclaimer),
    language,
  };
}
