import { useEffect, useState } from 'react';
import { Check, FileText, Loader2, ShieldCheck, X } from 'lucide-react';
import type { DocumentSourceMeta } from '../shared/types';
import { formatFileSize } from '../shared/helpers';

const ANALYSIS_STEPS = [
  'Scanning document...',
  'Detecting domain...',
  'Translating jargon...',
  'Building your plain-language summary...',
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
    }, 1500);
    return () => window.clearInterval(interval);
  }, []);

  const currentStep = ANALYSIS_STEPS[stepIndex] ?? ANALYSIS_STEPS[0];

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="max-w-2xl mx-auto px-4 sm:px-6 py-14 sm:py-24 animate-fade-up"
    >
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-navy-50 text-navy-900 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-navy-900 truncate">
                {sourceMeta?.name ?? 'Your document'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {sourceMeta?.sizeBytes
                  ? `${formatFileSize(sourceMeta.sizeBytes)} · In-memory analysis`
                  : 'Sample document · In-memory analysis'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        </div>

        <div className="relative h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mb-7">
          <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-navy-900 animate-shimmer" />
        </div>

        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-navy-900 tracking-tight">
            {currentStep}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Reading fine print, values, and obligations carefully so nothing important is missed.
          </p>
        </div>

        <ol className="space-y-3 border-t border-slate-100 pt-6">
          {ANALYSIS_STEPS.map((step, idx) => {
            const isComplete = idx < stepIndex;
            const isActive = idx === stepIndex;
            return (
              <li
                key={step}
                className={`flex items-center gap-3 text-sm transition-colors ${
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
                    <Loader2 className="w-4 h-4 text-navy-900 animate-spin" aria-hidden="true" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
                  )}
                </span>
                <span>{step}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-navy-800 shrink-0" aria-hidden="true" />
          <span>Zero-Storage Privacy: Processed temporarily in memory and never saved.</span>
        </div>
      </div>
    </section>
  );
}
