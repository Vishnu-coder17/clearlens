import { GoogleGenAI } from '@google/genai';
import {
  CLEARLENS_RESPONSE_SCHEMA,
  buildAnalysisSystemInstruction,
  buildTranslationSystemInstruction,
  isValidLanguageCode,
  validateAndNormalizeAnalysis,
} from '../shared/schema.ts';
import {
  estimateDecodedBase64Bytes,
  extractBase64Payload,
  isValidBase64,
  normalizeMimeType,
  sanitizeDisplayFilename,
} from '../shared/helpers.ts';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  MAX_TEXT_LENGTH,
  type AnalysisResult,
  type AnalyzeRequestPayload,
  type LanguageCode,
} from '../shared/types.ts';

const MODEL_NAME = 'gemini-helium';

function resolveGeminiApiKey(): string {
  const viteKey = (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
  if (viteKey) return viteKey;
  const processKey = (process.env.GEMINI_API_KEY ?? '').trim();
  if (processKey) return processKey;
  return '';
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Set VITE_GEMINI_API_KEY or GEMINI_API_KEY in your environment variables and rebuild.'
    );
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

function createAbortError(): Error {
  const err = new Error('The operation was cancelled.');
  err.name = 'AbortError';
  return err;
}

function getFriendlyApiError(err: unknown): string {
  const anyErr = err as {
    status?: number;
    statusCode?: number;
    message?: string;
  };
  const status = anyErr?.statusCode ?? anyErr?.status;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : '';

  if (rawMessage.includes('GEMINI_API_KEY') || rawMessage.includes('VITE_GEMINI_API_KEY')) {
    return 'Missing API key. Please set VITE_GEMINI_API_KEY or GEMINI_API_KEY in your environment variables.';
  }
  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return 'Unable to authorize the analysis service. Please verify your Gemini API key.';
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return 'The document analysis service is temporarily busy. Please wait a moment and try again.';
  }
  if (status === 400) {
    return 'We could not process this document format. Please try a clearer photo or PDF.';
  }
  if (status === 404) {
    return 'The configured analysis model is currently unavailable. Please try again shortly.';
  }
  return 'Something went wrong while analyzing your document. Please try again.';
}

function parseJsonResponseText(outputText: string | undefined): unknown {
  const raw = (outputText ?? '').trim();
  if (!raw) {
    throw new Error('The model returned an empty response.');
  }
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      window.clearTimeout(timer);
      reject(createAbortError());
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function callStructuredInteraction(params: {
  input: string | Array<Record<string, unknown>>;
  systemInstruction: string;
  signal?: AbortSignal;
}): Promise<unknown> {
  if (params.signal?.aborted) {
    throw createAbortError();
  }

  const ai = getGeminiClient();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (params.signal?.aborted) {
      throw createAbortError();
    }
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: params.input as never,
        system_instruction: params.systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CLEARLENS_RESPONSE_SCHEMA,
        },
      });
      if (params.signal?.aborted) {
        throw createAbortError();
      }
      return parseJsonResponseText(interaction.output_text);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError' || params.signal?.aborted) {
        throw createAbortError();
      }
      lastError = err;
      const status = (err as { status?: number })?.status;
      const retryable = status === 429 || status === 500 || status === 503;
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await waitWithSignal(650 * attempt, params.signal);
    }
  }

  throw lastError ?? new Error('Analysis failed.');
}

export async function analyzeDocument(
  payload: AnalyzeRequestPayload,
  signal?: AbortSignal
): Promise<AnalysisResult> {
  const language: LanguageCode = isValidLanguageCode(payload.language)
    ? payload.language
    : 'en';

  try {
    if (payload.mode === 'text') {
      const text = typeof payload.text === 'string' ? payload.text.trim() : '';
      if (!text) {
        throw new Error('Document text cannot be empty.');
      }
      if (text.length > MAX_TEXT_LENGTH) {
        throw new Error('Document text exceeds the maximum supported length.');
      }
      const label = sanitizeDisplayFilename(payload.documentLabel ?? 'Uploaded Document');
      const promptText = `Analyze the following document ("${label}") and return the structured plain-language breakdown.\n\n--- DOCUMENT START ---\n${text}\n--- DOCUMENT END ---`;

      const rawJson = await callStructuredInteraction({
        input: promptText,
        systemInstruction: buildAnalysisSystemInstruction(language),
        signal,
      });
      return validateAndNormalizeAnalysis(rawJson, language);
    }

    const fileName = sanitizeDisplayFilename(payload.fileName ?? 'Uploaded Document');
    const mimeType = normalizeMimeType(payload.mimeType, fileName);
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
      throw new Error(
        'Unsupported file type. Please upload a PDF, JPG, PNG, WebP, or HEIC document.'
      );
    }

    const cleanBase64 = extractBase64Payload(payload.base64Data).replace(/\s+/g, '');
    if (!cleanBase64 || !isValidBase64(cleanBase64)) {
      throw new Error('Uploaded file data is invalid or corrupted.');
    }

    const decodedBytes = estimateDecodedBase64Bytes(cleanBase64);
    if (decodedBytes <= 0 || decodedBytes > MAX_FILE_BYTES) {
      throw new Error('Uploaded file must be between 1 byte and 10 MB.');
    }

    const isPdf = mimeType === 'application/pdf';
    const contentBlock = isPdf
      ? { type: 'document', mime_type: mimeType, data: cleanBase64 }
      : { type: 'image', mime_type: mimeType, data: cleanBase64 };

    const rawJson = await callStructuredInteraction({
      input: [
        contentBlock,
        {
          type: 'text',
          text: `Carefully read every visible word, number, table, handwritten note, and fine-print clause in this document ("${fileName}") and return the structured plain-language breakdown.`,
        },
      ],
      systemInstruction: buildAnalysisSystemInstruction(language),
      signal,
    });
    return validateAndNormalizeAnalysis(rawJson, language);
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    if (err instanceof Error && (
      err.message.includes('Unsupported file type') ||
      err.message.includes('cannot be empty') ||
      err.message.includes('exceeds the maximum') ||
      err.message.includes('between 1 byte and 10 MB') ||
      err.message.includes('invalid or corrupted')
    )) {
      throw err;
    }
    throw new Error(getFriendlyApiError(err));
  }
}

export async function translateAnalysis(
  analysis: AnalysisResult,
  targetLanguage: LanguageCode,
  signal?: AbortSignal
): Promise<AnalysisResult> {
  if (!isValidLanguageCode(targetLanguage)) {
    throw new Error('Unsupported target language.');
  }

  let sourceAnalysis: AnalysisResult;
  try {
    sourceAnalysis = validateAndNormalizeAnalysis(analysis, 'en');
  } catch {
    throw new Error('Invalid source analysis payload.');
  }

  const payloadJson = JSON.stringify(sourceAnalysis);
  if (payloadJson.length > 100000) {
    throw new Error('Analysis content is too large to translate.');
  }

  try {
    const rawJson = await callStructuredInteraction({
      input: `Translate the following ClearLens JSON analysis object while preserving structure, domain, riskLevel, numeric values, and exact source excerpts:\n\n${payloadJson}`,
      systemInstruction: buildTranslationSystemInstruction(targetLanguage),
      signal,
    });
    const translated = validateAndNormalizeAnalysis(rawJson, targetLanguage);
    translated.domain = sourceAnalysis.domain;
    translated.riskLevel = sourceAnalysis.riskLevel;
    return translated;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    throw new Error(getFriendlyApiError(err));
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected file.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Could not read the selected file. Please try again.'));
    };
    reader.readAsDataURL(file);
  });
}
