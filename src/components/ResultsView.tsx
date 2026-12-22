import { useState, type CSSProperties } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Printer,
  RotateCcw,
  Scale,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import type {
  AnalysisResult,
  DocumentSourceMeta,
  LanguageCode,
} from '../shared/types';
import { UI_LABELS } from '../utils/uiLabels';
import { LanguageBridgeBar } from './LanguageBridgeBar';
import { InsightGrid } from './InsightGrid';
import { LabRangeBars } from './LabRangeBars';
import { MedicalBridgeModule } from './MedicalBridgeModule';
import { LegalBridgeModule } from './LegalBridgeModule';
import { ListenButton } from './ListenButton';

interface ResultsViewProps {
  result: AnalysisResult;
  sourceMeta: DocumentSourceMeta | null;
  translatingTo: LanguageCode | null;
  translateError: string | null;
  onSelectLanguage: (lang: LanguageCode) => void;
  onDismissTranslateError: () => void;
  onReset: () => void;
}

export function ResultsView({
  result,
  sourceMeta,
  translatingTo,
  translateError,
  onSelectLanguage,
  onDismissTranslateError,
  onReset,
}: ResultsViewProps) {
  const [showSource, setShowSource] = useState(false);
  const labels = UI_LABELS[result.language];

  const isMedical = result.domain === 'MEDICAL';
  const isLegal = result.domain === 'LEGAL';
  const DomainIcon = isMedical ? Stethoscope : isLegal ? Scale : FileText;
  const labMarkers = result.medicalBridge?.labMarkers ?? [];

  const riskConfig =
    result.riskLevel === 'HIGH'
      ? {
          icon: AlertCircle,
          container: 'bg-red-50 text-red-900 border-red-200',
          iconColor: 'text-red-700',
        }
      : result.riskLevel === 'MODERATE'
        ? {
            icon: AlertTriangle,
            container: 'bg-amber-50 text-amber-900 border-amber-200',
            iconColor: 'text-amber-700',
          }
        : {
            icon: CheckCircle2,
            container: 'bg-emerald-50 text-emerald-900 border-emerald-200',
            iconColor: 'text-emerald-700',
          };

  const RiskIcon = riskConfig.icon;
  const hasSourcePreview = Boolean(sourceMeta?.previewText || sourceMeta?.previewUrl);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Compact collapsed top "Scan another document" bar */}
      <div className="animate-compact-bar bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-xs no-print">
        <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm">
          <DomainIcon className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-navy-900 truncate">
            {sourceMeta?.name ?? result.categoryLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="tactile-press inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.scanAnother}</span>
        </button>
      </div>

      {/* Language Bridge Toggle */}
      <div
        className="stagger-card"
        style={{ '--stagger-delay': '0ms' } as CSSProperties}
      >
        <LanguageBridgeBar
          activeLanguage={result.language}
          translatingTo={translatingTo}
          onSelectLanguage={onSelectLanguage}
        />
      </div>

      {translateError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-900"
        >
          <span>{translateError}</span>
          <button
            type="button"
            onClick={onDismissTranslateError}
            className="text-xs font-semibold text-red-800 hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Bottom Line Header Card */}
      <section
        aria-label="Document summary"
        className="stagger-card bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm"
        style={{ '--stagger-delay': '40ms' } as CSSProperties}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 bg-navy-50 px-2.5 py-1 rounded-md border border-navy-100">
                <DomainIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {result.categoryLabel}
              </span>
              {sourceMeta?.name &&
                sourceMeta.name.trim().toLowerCase() !==
                  result.categoryLabel.trim().toLowerCase() && (
                  <span className="text-xs text-slate-500 truncate max-w-[260px]">
                    {sourceMeta.name}
                  </span>
                )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight leading-tight">
              {result.documentTitle}
            </h1>

            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 mb-1">
                {labels.bottomLineLabel}
              </p>
              <p className="text-base sm:text-lg text-slate-800 leading-relaxed font-medium">
                {result.bottomLine}
              </p>
            </div>
          </div>

          {/* Risk / Complexity Summary Box */}
          <div
            className={`lg:w-72 shrink-0 rounded-xl border p-4 ${riskConfig.container}`}
          >
            <p className="text-xs font-medium opacity-80 mb-1">
              {labels.riskLabelPrefix}
            </p>
            <div className="flex items-center gap-2">
              <RiskIcon className={`w-5 h-5 shrink-0 ${riskConfig.iconColor}`} aria-hidden="true" />
              <p className="text-sm font-bold leading-snug">{result.riskLabel}</p>
            </div>
            {result.riskReason && (
              <p className="text-xs leading-relaxed mt-2 opacity-90">
                {result.riskReason}
              </p>
            )}
          </div>
        </div>

        {/* Action utility strip */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap items-center gap-2">
            <ListenButton result={result} />
            {hasSourcePreview && (
              <button
                type="button"
                onClick={() => setShowSource((prev) => !prev)}
                aria-expanded={showSource}
                className="tactile-press inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-navy-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
              >
                {showSource ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{showSource ? labels.hideOriginal : labels.viewOriginal}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-press inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-navy-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.printSummary}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="tactile-press inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.newDocument}</span>
          </button>
        </div>

        {showSource && hasSourcePreview && (
          <div className="mt-4 pt-4 border-t border-slate-100 tab-panel-enter">
            {sourceMeta?.previewText ? (
              <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4 max-h-80 overflow-y-auto leading-relaxed">
                {sourceMeta.previewText}
              </pre>
            ) : sourceMeta?.previewUrl && sourceMeta.mimeType.startsWith('image/') ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex justify-center">
                <img
                  src={sourceMeta.previewUrl}
                  alt={`Preview of ${sourceMeta.name}`}
                  className="max-h-96 rounded-lg object-contain"
                />
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Original PDF preview is kept strictly in memory during analysis.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Animated Visual Lab Range Bars (when numeric labs exist) */}
      {isMedical && labMarkers.length > 0 && (
        <LabRangeBars markers={labMarkers} language={result.language} baseDelayMs={80} />
      )}

      {/* Traffic-Light Insight Grid */}
      <InsightGrid
        criticalAlerts={result.criticalAlerts}
        watchItems={result.watchItems}
        normalItems={result.normalItems}
        language={result.language}
      />

      {/* Domain-Specific Bridge Module */}
      {isMedical && <MedicalBridgeModule result={result} />}
      {(isLegal || (!isMedical && result.legalBridge)) && (
        <LegalBridgeModule result={result} />
      )}

      {/* Safety & Disclaimer Footer */}
      <footer
        className="stagger-card bg-slate-100/80 border border-slate-200 rounded-2xl px-5 py-4 flex items-start gap-3"
        style={{ '--stagger-delay': '280ms' } as CSSProperties}
      >
        <ShieldAlert className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {result.disclaimer}
        </p>
      </footer>
    </div>
  );
}
