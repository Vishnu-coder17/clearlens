import { Globe, Loader2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../shared/types';
import { UI_LABELS } from '../utils/uiLabels';

interface LanguageBridgeBarProps {
  activeLanguage: LanguageCode;
  translatingTo: LanguageCode | null;
  onSelectLanguage: (lang: LanguageCode) => void;
}

export function LanguageBridgeBar({
  activeLanguage,
  translatingTo,
  onSelectLanguage,
}: LanguageBridgeBarProps) {
  const labels = UI_LABELS[activeLanguage];
  const isBusy = translatingTo !== null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        <Globe className="w-4 h-4 text-navy-800 shrink-0" aria-hidden="true" />
        <span>{labels.languageBridgeLabel}</span>
        {isBusy && (
          <span className="inline-flex items-center gap-1.5 text-navy-800 font-medium">
            <span aria-hidden="true">·</span>
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            <span>
              {labels.translatingLabel}{' '}
              {SUPPORTED_LANGUAGES.find((l) => l.code === translatingTo)?.englishLabel}
            </span>
          </span>
        )}
      </div>

      <div
        role="group"
        aria-label="Language Bridge"
        className="grid grid-cols-2 sm:flex sm:items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto"
      >
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isActive = activeLanguage === lang.code && !translatingTo;
          const isTarget = translatingTo === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onSelectLanguage(lang.code)}
              aria-pressed={activeLanguage === lang.code}
              disabled={isBusy && !isTarget}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[40px] px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 ${
                isActive || isTarget
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-navy-900 hover:bg-white/70'
              }`}
            >
              {isTarget && (
                <Loader2 className="w-3 h-3 animate-spin shrink-0" aria-hidden="true" />
              )}
              <span>{lang.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
