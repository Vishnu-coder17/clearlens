import type {
  AnalysisResult,
  AnalyzeRequestPayload,
  LanguageCode,
} from '../shared/types';

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (typeof data?.error === 'string' && data.error.trim()) {
      return data.error;
    }
  } catch {
    // Fallback below
  }
  if (response.status === 413) {
    return 'This document is too large to analyze. Please upload a file under 10 MB.';
  }
  return 'Unable to complete the request right now. Please try again.';
}

export async function analyzeDocument(
  payload: AnalyzeRequestPayload,
  signal?: AbortSignal
): Promise<AnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const data = (await response.json()) as { analysis?: AnalysisResult };
  if (!data?.analysis) {
    throw new Error('The analysis response was incomplete. Please try again.');
  }
  return data.analysis;
}

export async function translateAnalysis(
  analysis: AnalysisResult,
  targetLanguage: LanguageCode,
  signal?: AbortSignal
): Promise<AnalysisResult> {
  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ analysis, targetLanguage }),
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const data = (await response.json()) as { analysis?: AnalysisResult };
  if (!data?.analysis) {
    throw new Error('The translation response was incomplete. Please try again.');
  }
  return data.analysis;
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
