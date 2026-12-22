import type { CSSProperties } from 'react';
import { CalendarClock, MessageSquareQuote, Moon, Sun, Sunrise } from 'lucide-react';
import type { AnalysisResult } from '../shared/types';
import {
  formatAllDoctorQuestions,
  formatMedicationScheduleText,
} from '../shared/helpers';
import { UI_LABELS } from '../utils/uiLabels';
import { CopyButton } from './CopyButton';

interface MedicalBridgeModuleProps {
  result: AnalysisResult;
}

export function MedicalBridgeModule({ result }: MedicalBridgeModuleProps) {
  const bridge = result.medicalBridge;
  if (!bridge) return null;

  const labels = UI_LABELS[result.language];
  const hasMeds = bridge.medications.length > 0;
  const hasQuestions = bridge.doctorQuestions.length > 0;
  const scheduleCopyText = formatMedicationScheduleText(result);
  const questionsCopyText = formatAllDoctorQuestions(bridge.doctorQuestions);

  return (
    <div className="space-y-6">
      <section
        aria-label={labels.medScheduleTitle}
        className="stagger-card bg-white border border-slate-200 rounded-2xl overflow-hidden"
        style={{ '--stagger-delay': '240ms' } as CSSProperties}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-navy-900 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-navy-900 leading-snug">
                {labels.medScheduleTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 pl-7">
              {labels.medScheduleSubtitle}
            </p>
          </div>
          {hasMeds && (
            <CopyButton
              text={scheduleCopyText}
              label={labels.copy}
              copiedLabel={labels.copied}
              ariaLabel="Copy medication schedule"
              className="no-print self-start sm:self-auto"
            />
          )}
        </div>

        {!hasMeds ? (
          <p className="px-5 sm:px-6 py-6 text-sm text-slate-600">
            {labels.noMedsFound}
          </p>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">{labels.colMedication}</th>
                    <th className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Sunrise className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                        {labels.colMorning}
                      </span>
                    </th>
                    <th className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-orange-600" aria-hidden="true" />
                        {labels.colAfternoon}
                      </span>
                    </th>
                    <th className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Moon className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
                        {labels.colNight}
                      </span>
                    </th>
                    <th className="px-6 py-3">{labels.colNotes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {bridge.medications.map((med, idx) => (
                    <tr key={`${med.medication}-${idx}`} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4 align-top">
                        <p className="font-semibold text-navy-900">{med.medication}</p>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                          {med.dosage}
                          {med.duration ? ` · ${med.duration}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-4 align-top text-slate-800 font-medium tabular-nums">
                        {med.morning}
                      </td>
                      <td className="px-4 py-4 align-top text-slate-800 font-medium tabular-nums">
                        {med.afternoon}
                      </td>
                      <td className="px-4 py-4 align-top text-slate-800 font-medium tabular-nums">
                        {med.night}
                      </td>
                      <td className="px-6 py-4 align-top text-slate-600 leading-relaxed max-w-xs">
                        {med.instructions || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked schedule cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {bridge.medications.map((med, idx) => (
                <div key={`${med.medication}-m-${idx}`} className="p-5 space-y-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{med.medication}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      {med.dosage}
                      {med.duration ? ` · ${med.duration}` : ''}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                      <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
                        <Sunrise className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                        {labels.colMorning}
                      </span>
                      <span className="text-navy-900 font-semibold tabular-nums block">
                        {med.morning}
                      </span>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                      <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
                        <Sun className="w-3.5 h-3.5 text-orange-600 shrink-0" aria-hidden="true" />
                        {labels.colAfternoon}
                      </span>
                      <span className="text-navy-900 font-semibold tabular-nums block">
                        {med.afternoon}
                      </span>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                      <span className="flex items-center gap-1 text-slate-500 font-medium mb-1">
                        <Moon className="w-3.5 h-3.5 text-navy-700 shrink-0" aria-hidden="true" />
                        {labels.colNight}
                      </span>
                      <span className="text-navy-900 font-semibold tabular-nums block">
                        {med.night}
                      </span>
                    </div>
                  </div>
                  {med.instructions && (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {med.instructions}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {bridge.followUpSummary && (
          <div className="px-5 sm:px-6 py-3.5 bg-navy-50/70 border-t border-slate-200 text-sm text-navy-900">
            <span className="font-semibold mr-2">{labels.followUpLabel}:</span>
            <span className="text-slate-700">{bridge.followUpSummary}</span>
          </div>
        )}
      </section>

      {hasQuestions && (
        <section
          aria-label={labels.doctorQuestionsTitle}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="w-5 h-5 text-navy-900 shrink-0" aria-hidden="true" />
                <h2 className="text-lg font-bold text-navy-900 leading-snug">
                  {labels.doctorQuestionsTitle}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 pl-7">
                {labels.doctorQuestionsSubtitle}
              </p>
            </div>
            <CopyButton
              text={questionsCopyText}
              label={labels.copyAll}
              copiedLabel={labels.copied}
              variant="primary"
              ariaLabel="Copy all doctor questions"
              className="no-print self-start sm:self-auto"
            />
          </div>

          <ol className="divide-y divide-slate-100">
            {bridge.doctorQuestions.map((question, idx) => (
              <li
                key={`q-${idx}`}
                className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-navy-50 text-navy-900 text-xs font-bold font-mono tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed font-medium">
                    {question}
                  </p>
                </div>
                <CopyButton
                  text={question}
                  label={labels.copy}
                  copiedLabel={labels.copied}
                  ariaLabel={`Copy question ${idx + 1}`}
                  className="no-print self-end sm:self-center"
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
