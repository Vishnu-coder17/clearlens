import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, Mail, Scale } from 'lucide-react';
import type { AnalysisResult, RiskLevel } from '../shared/types';
import { formatNegotiationCopyText } from '../shared/helpers';
import { UI_LABELS } from '../utils/uiLabels';
import { CopyButton } from './CopyButton';

interface LegalBridgeModuleProps {
  result: AnalysisResult;
}

function ImpactIndicator({ level }: { level: RiskLevel }) {
  if (level === 'HIGH') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-800 shrink-0">
        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
        High impact
      </span>
    );
  }
  if (level === 'LOW') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Standard
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 shrink-0">
      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
      Worth clarifying
    </span>
  );
}

export function LegalBridgeModule({ result }: LegalBridgeModuleProps) {
  const bridge = result.legalBridge;
  if (!bridge) return null;

  const labels = UI_LABELS[result.language];
  const hasClauses = bridge.clauses.length > 0;
  const template = bridge.negotiationTemplate;
  const hasTemplate = Boolean(template.body.trim());
  const fullCopyText = formatNegotiationCopyText(template.subject, template.body);

  return (
    <div className="space-y-6">
      {hasClauses && (
        <section
          aria-label={labels.clauseTranslatorTitle}
          className="stagger-card bg-white border border-slate-200 rounded-2xl overflow-hidden"
          style={{ '--stagger-delay': '240ms' } as React.CSSProperties}
        >
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-navy-900 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-navy-900 leading-snug">
                {labels.clauseTranslatorTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 pl-7">
              {labels.clauseTranslatorSubtitle}
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {bridge.clauses.map((clause, idx) => (
              <article key={`clause-${idx}`} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-sm sm:text-base font-bold text-navy-900">
                    {clause.clauseTitle}
                  </h3>
                  <ImpactIndicator level={clause.impactLevel} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-stretch">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      {labels.originalJargonLabel}
                    </p>
                    <p className="text-xs sm:text-sm font-mono text-slate-700 leading-relaxed break-words">
                      “{clause.originalJargon}”
                    </p>
                  </div>

                  <div className="hidden md:flex items-center justify-center text-slate-400">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>

                  <div className="bg-navy-50/70 border border-navy-100 rounded-xl p-4">
                    <p className="text-xs font-semibold text-navy-800 mb-2">
                      {labels.plainMeaningLabel}
                    </p>
                    <p className="text-sm text-navy-950 leading-relaxed font-medium">
                      {clause.plainMeaning}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {hasTemplate && (
        <section
          aria-label={labels.negotiationTitle}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-navy-900 shrink-0" aria-hidden="true" />
                <h2 className="text-lg font-bold text-navy-900 leading-snug">
                  {labels.negotiationTitle}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 pl-7">
                {labels.negotiationSubtitle}
              </p>
            </div>
            <CopyButton
              text={fullCopyText}
              label={labels.copyMessage}
              copiedLabel={labels.messageCopied}
              variant="primary"
              ariaLabel="Copy clarification and negotiation message"
              className="no-print self-start sm:self-auto"
            />
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-xs sm:text-sm border-b border-slate-100 pb-3.5">
              <div>
                <span className="font-semibold text-slate-500 mr-2">{labels.toLabel}:</span>
                <span className="font-medium text-navy-900">{template.recipientRole}</span>
              </div>
              {template.subject && (
                <div>
                  <span className="font-semibold text-slate-500 mr-2">{labels.subjectLabel}:</span>
                  <span className="font-medium text-navy-900">{template.subject}</span>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:p-5">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {template.body}
              </pre>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
