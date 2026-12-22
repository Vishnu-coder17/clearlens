import { useEffect, useState } from 'react';
import { Check, Loader2, ShieldCheck, X } from 'lucide-react';
import type { DocumentSourceMeta } from '../shared/types';
import { formatFileSize } from '../shared/helpers';
import { BrandMark } from './BrandMark';

const ANALYSIS_STEPS = [
  'Reading pages...',
  'Detecting domain...',
  'Translating jargon...',
] as const;

interface AnalysisLoaderProps {
  sourceMeta: DocumentSourceMeta | null;
  onCancel: () => void;
}

export function AnalysisLoader({ sourceMeta, onCancel }: AnalysisLoaderProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStepIndex((prev) => (prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev));
    }, 1600);
    return () => window.clearInterval(interval);
  }, []);

  const currentStep = ANALYSIS_STEPS[stepIndex] ?? ANALYSIS_STEPS[0];
  const hasImagePreview = Boolean(
    sourceMeta?.previewUrl && sourceMeta.mimeType.startsWith('image/')
  );

  const sourceSubtitle = sourceMeta?.sizeBytes
    ? `${formatFileSize(sourceMeta.sizeBytes)} · In-memory analysis`
    : sourceMeta?.kind === 'paste'
      ? 'Pasted text · In-memory analysis'
      : 'Sample document · In-memory analysis';

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-20 animate-fade-up"
    >
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-sm">
        <div className="flex items-start justify-between gap-4 mb-7">
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy-900 truncate">
              {sourceMeta?.name ?? 'Your document'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{sourceSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="tactile-press inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[176px_1fr] gap-6 sm:gap-8 items-center">
          {/* Optical Scan Beam Document Thumbnail */}
          <div className="mx-auto sm:mx-0 w-40 sm:w-44 aspect-[3/4] rounded-xl border border-slate-200 bg-slate-50 relative overflow-hidden shadow-sm">
            {hasImagePreview ? (
              <img
                src={sourceMeta!.previewUrl}
                alt={`Scanning ${sourceMeta!.name}`}
                className="w-full h-full object-cover opacity-90"
              />
            ) : (
              <div className="w-full h-full p-4 flex flex-col justify-between bg-white">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                  <BrandMark className="w-5 h-5 shrink-0" />
                  <div className="h-2 w-16 rounded-full bg-slate-200" />
                </div>
                <div className="space-y-2.5 py-2 flex-1">
                  <div className="h-2 w-full rounded-full bg-slate-200/90" />
                  <div className="h-2 w-5/6 rounded-full bg-slate-100" />
                  <div className="h-2 w-4/5 rounded-full bg-slate-200/80" />
                  <div className="h-2 w-full rounded-full bg-slate-100" />
                  <div className="pt-2 space-y-2">
                    <div className="h-2 w-3/4 rounded-full bg-slate-200/90" />
                    <div className="h-2 w-full rounded-full bg-slate-100" />
                    <div className="h-2 w-2/3 rounded-full bg-slate-200/70" />
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="h-1.5 w-10 rounded-full bg-emerald-200" />
                  <div className="h-1.5 w-6 rounded-full bg-slate-200" />
                </div>
              </div>
            )}

            {/* GPU-composited optical laser scan beam */}
            <div className="laser-scan-beam" aria-hidden="true" />
          </div>

          {/* Stepped Status Ticker */}
          <div className="space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-navy-900 tracking-tight transition-opacity duration-200">
                {currentStep}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Reading fine print, numeric values, and obligations carefully so nothing important is missed.
              </p>
            </div>

            <div className="relative h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-navy-900 via-emerald-600 to-cyan-500 animate-shimmer" />
            </div>

            <ol className="space-y-2.5 pt-1">
              {ANALYSIS_STEPS.map((step, idx) => {
                const isComplete = idx < stepIndex;
                const isActive = idx === stepIndex;
                return (
                  <li
                    key={step}
                    className={`flex items-center gap-3 text-sm transition-colors duration-200 ${
                      isComplete
                        ? 'text-emerald-800'
                        : isActive
                          ? 'text-navy-900 font-semibold'
                          : 'text-slate-400'
                    }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center shrink-0">
                      {isComplete ? (
                        <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" aria-hidden="true" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
                      )}
                    </span>
                    <span>{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>Zero-Storage Privacy: Processed temporarily in memory and never saved.</span>
        </div>
      </div>
    </section>
  );
}
