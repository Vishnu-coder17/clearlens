import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { UploadHero } from './components/UploadHero';
import { AnalysisLoader } from './components/AnalysisLoader';
import { ResultsView } from './components/ResultsView';
import { analyzeDocument, readFileAsDataUrl, translateAnalysis } from './utils/api';
import { extractBase64Payload, normalizeMimeType } from './shared/helpers';
import type {
  AnalysisResult,
  DocumentSourceMeta,
  LanguageCode,
  SampleDocument,
} from './shared/types';

type ViewPhase = 'upload' | 'analyzing' | 'results';

export default function App() {
  const [phase, setPhase] = useState<ViewPhase>('upload');
  const [sourceMeta, setSourceMeta] = useState<DocumentSourceMeta | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<LanguageCode>('en');
  const [translations, setTranslations] = useState<Partial<Record<LanguageCode, AnalysisResult>>>({});
  const [translatingTo, setTranslatingTo] = useState<LanguageCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const translateAbortRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | undefined>(undefined);

  const currentResult = translations[activeLanguage] ?? translations.en ?? null;

  useEffect(() => {
    previewUrlRef.current = sourceMeta?.previewUrl;
  }, [sourceMeta?.previewUrl]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      translateAbortRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function clearAllInMemory() {
    abortRef.current?.abort();
    translateAbortRef.current?.abort();
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = undefined;
    }
    setTranslations({});
    setActiveLanguage('en');
    setTranslatingTo(null);
    setTranslateError(null);
    setSourceMeta(null);
    setErrorMessage(null);
    setPhase('upload');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleScrollTo(sectionId: string) {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleSelectFile(file: File, source: 'file' | 'camera') {
    abortRef.current?.abort();
    translateAbortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    const mimeType = normalizeMimeType(file.type, file.name);
    const previewUrl = mimeType.startsWith('image/')
      ? URL.createObjectURL(file)
      : undefined;

    setErrorMessage(null);
    setTranslateError(null);
    setTranslations({});
    setActiveLanguage('en');
    setSourceMeta({
      kind: source,
      name: file.name || (source === 'camera' ? 'Camera Photo' : 'Uploaded Document'),
      mimeType,
      sizeBytes: file.size,
      previewUrl,
    });
    setPhase('analyzing');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const base64Data = extractBase64Payload(dataUrl);
      const analysis = await analyzeDocument(
        {
          mode: 'file',
          mimeType,
          base64Data,
          fileName: file.name,
          language: 'en',
        },
        controller.signal
      );
      setTranslations({ en: analysis });
      setActiveLanguage('en');
      setPhase('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not analyze this document. Please try again.'
      );
      setPhase('upload');
    }
  }

  async function handleSelectSample(sample: SampleDocument) {
    abortRef.current?.abort();
    translateAbortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    setTranslateError(null);
    setTranslations({});
    setActiveLanguage('en');
    setSourceMeta({
      kind: 'sample',
      name: sample.title,
      mimeType: 'text/plain',
      previewText: sample.content,
    });
    setPhase('analyzing');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const analysis = await analyzeDocument(
        {
          mode: 'text',
          text: sample.content,
          documentLabel: sample.title,
          language: 'en',
        },
        controller.signal
      );
      setTranslations({ en: analysis });
      setActiveLanguage('en');
      setPhase('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not analyze the sample document. Please try again.'
      );
      setPhase('upload');
    }
  }

  async function handleSelectLanguage(targetLang: LanguageCode) {
    if (targetLang === activeLanguage && !translatingTo) return;
    setTranslateError(null);

    if (translations[targetLang]) {
      translateAbortRef.current?.abort();
      setTranslatingTo(null);
      setActiveLanguage(targetLang);
      return;
    }

    const baseAnalysis = translations.en ?? currentResult;
    if (!baseAnalysis) return;

    translateAbortRef.current?.abort();
    const controller = new AbortController();
    translateAbortRef.current = controller;
    setTranslatingTo(targetLang);

    try {
      const translated = await translateAnalysis(
        baseAnalysis,
        targetLang,
        controller.signal
      );
      setTranslations((prev) => ({ ...prev, [targetLang]: translated }));
      setActiveLanguage(targetLang);
      setTranslatingTo(null);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      setTranslatingTo(null);
      setTranslateError(
        err instanceof Error
          ? err.message
          : 'Translation failed. Please try selecting the language again.'
      );
    }
  }

  async function handleSubmitPastedText(text: string, title: string) {
    abortRef.current?.abort();
    translateAbortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    setTranslateError(null);
    setTranslations({});
    setActiveLanguage('en');
    setSourceMeta({
      kind: 'paste',
      name: title,
      mimeType: 'text/plain',
      previewText: text,
    });
    setPhase('analyzing');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const analysis = await analyzeDocument(
        {
          mode: 'text',
          text,
          documentLabel: title,
          language: 'en',
        },
        controller.signal
      );
      setTranslations({ en: analysis });
      setActiveLanguage('en');
      setPhase('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not analyze the pasted text. Please try again.'
      );
      setPhase('upload');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-slate-900">
      <Header
        hasResults={phase === 'results'}
        onReset={clearAllInMemory}
        onScrollTo={handleScrollTo}
        primaryButtonLabel={phase === 'results' ? 'New Document' : 'Scan Document'}
      />

      <main className="flex-1">
        {phase === 'upload' && (
          <UploadHero
            onSelectFile={handleSelectFile}
            onSubmitPastedText={handleSubmitPastedText}
            onSelectSample={handleSelectSample}
            errorMessage={errorMessage}
            onClearError={() => setErrorMessage(null)}
          />
        )}

        {phase === 'analyzing' && (
          <AnalysisLoader sourceMeta={sourceMeta} onCancel={clearAllInMemory} />
        )}

        {phase === 'results' && currentResult && (
          <ResultsView
            result={currentResult}
            sourceMeta={sourceMeta}
            translatingTo={translatingTo}
            translateError={translateError}
            onSelectLanguage={handleSelectLanguage}
            onDismissTranslateError={() => setTranslateError(null)}
            onReset={clearAllInMemory}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-navy-900">ClearLens</span>
          <span>Educational plain-language document translations · Zero-storage in-memory design</span>
        </div>
      </footer>
    </div>
  );
}
