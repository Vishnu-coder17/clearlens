import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  CLEARLENS_RESPONSE_SCHEMA,
  buildAnalysisSystemInstruction,
  buildTranslationSystemInstruction,
  isValidLanguageCode,
  validateAndNormalizeAnalysis,
} from './src/shared/schema.ts';
import {
  estimateDecodedBase64Bytes,
  extractBase64Payload,
  isValidBase64,
  normalizeMimeType,
  sanitizeDisplayFilename,
} from './src/shared/helpers.ts';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_BYTES,
  MAX_TEXT_LENGTH,
  type AnalysisResult,
  type LanguageCode,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-helium';
const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.'
    );
    (err as Error & { statusCode?: number }).statusCode = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getFriendlyApiError(err: unknown): { status: number; message: string } {
  const anyErr = err as {
    status?: number;
    statusCode?: number;
    message?: string;
    code?: string;
  };
  const status = anyErr?.statusCode ?? anyErr?.status ?? 500;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : '';

  if (rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'The analysis service is missing its API key. Please check Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Unable to authorize the analysis service. Please verify your API key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'The document analysis service is temporarily busy. Please wait a moment and try again.',
    };
  }
  if (status === 400) {
    return {
      status: 400,
      message: 'We could not process this document format. Please try a clearer photo or PDF.',
    };
  }
  if (status === 404) {
    return {
      status: 404,
      message: 'The configured analysis model is currently unavailable. Please try again shortly.',
    };
  }
  return {
    status: 502,
    message: 'Something went wrong while analyzing your document. Please try again.',
  };
}

function parseJsonResponseText(outputText: string | undefined): unknown {
  const raw = (outputText ?? '').trim();
  if (!raw) {
    throw new Error('The model returned an empty response.');
  }
  // Guard cleanly in case any fence wraps JSON despite response_format
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callStructuredInteraction(params: {
  input: string | Array<Record<string, unknown>>;
  systemInstruction: string;
}): Promise<unknown> {
  const ai = getGeminiClient();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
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
      return parseJsonResponseText(interaction.output_text);
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const retryable = status === 429 || status === 500 || status === 503;
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 650 * attempt));
    }
  }

  throw lastError ?? new Error('Analysis failed.');
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      const language: LanguageCode = isValidLanguageCode(body.language) ? body.language : 'en';
      const mode = body.mode;

      if (mode === 'text') {
        const text = typeof body.text === 'string' ? body.text.trim() : '';
        if (!text) {
          res.status(400).json({ error: 'Document text cannot be empty.' });
          return;
        }
        if (text.length > MAX_TEXT_LENGTH) {
          res.status(400).json({ error: 'Document text exceeds the maximum supported length.' });
          return;
        }
        const label =
          typeof body.documentLabel === 'string'
            ? sanitizeDisplayFilename(body.documentLabel)
            : 'Uploaded Document';

        const promptText = `Analyze the following document ("${label}") and return the structured plain-language breakdown.\n\n--- DOCUMENT START ---\n${text}\n--- DOCUMENT END ---`;
        const rawJson = await callStructuredInteraction({
          input: promptText,
          systemInstruction: buildAnalysisSystemInstruction(language),
        });
        const analysis = validateAndNormalizeAnalysis(rawJson, language);
        res.setHeader('Cache-Control', 'no-store');
        res.json({ analysis });
        return;
      }

      if (mode === 'file') {
        const rawMime = typeof body.mimeType === 'string' ? body.mimeType : '';
        const fileName =
          typeof body.fileName === 'string'
            ? sanitizeDisplayFilename(body.fileName)
            : 'Uploaded Document';
        const mimeType = normalizeMimeType(rawMime, fileName);

        if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
          res.status(400).json({
            error: 'Unsupported file type. Please upload a PDF, JPG, PNG, WebP, or HEIC document.',
          });
          return;
        }

        const rawBase64 = typeof body.base64Data === 'string' ? body.base64Data : '';
        const cleanBase64 = extractBase64Payload(rawBase64).replace(/\s+/g, '');
        if (!cleanBase64 || !isValidBase64(cleanBase64)) {
          res.status(400).json({ error: 'Uploaded file data is invalid or corrupted.' });
          return;
        }

        const decodedBytes = estimateDecodedBase64Bytes(cleanBase64);
        if (decodedBytes <= 0 || decodedBytes > MAX_FILE_BYTES) {
          res.status(400).json({ error: 'Uploaded file must be between 1 byte and 10 MB.' });
          return;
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
        });

        const analysis = validateAndNormalizeAnalysis(rawJson, language);
        res.setHeader('Cache-Control', 'no-store');
        res.json({ analysis });
        return;
      }

      res.status(400).json({ error: 'Invalid analysis mode.' });
    } catch (err) {
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      if (!isValidLanguageCode(body.targetLanguage)) {
        res.status(400).json({ error: 'Unsupported target language.' });
        return;
      }

      const targetLanguage: LanguageCode = body.targetLanguage;
      let sourceAnalysis: AnalysisResult;
      try {
        sourceAnalysis = validateAndNormalizeAnalysis(body.analysis, 'en');
      } catch {
        res.status(400).json({ error: 'Invalid source analysis payload.' });
        return;
      }

      const payloadJson = JSON.stringify(sourceAnalysis);
      if (payloadJson.length > 100000) {
        res.status(400).json({ error: 'Analysis content is too large to translate.' });
        return;
      }

      const rawJson = await callStructuredInteraction({
        input: `Translate the following ClearLens JSON analysis object while preserving structure, domain, riskLevel, numeric values, and exact source excerpts:\n\n${payloadJson}`,
        systemInstruction: buildTranslationSystemInstruction(targetLanguage),
      });

      const translated = validateAndNormalizeAnalysis(rawJson, targetLanguage);
      // Preserve structural classification faithfully across translations
      translated.domain = sourceAnalysis.domain;
      translated.riskLevel = sourceAnalysis.riskLevel;

      res.setHeader('Cache-Control', 'no-store');
      res.json({ analysis: translated });
    } catch (err) {
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Always return clean JSON for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.method !== 'GET') {
        res.status(404).end();
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClearLens server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ClearLens server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
