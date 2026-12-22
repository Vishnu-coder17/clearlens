import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { InsightItem, LanguageCode } from '../shared/types';
import { UI_LABELS } from '../utils/uiLabels';

interface InsightGridProps {
  criticalAlerts: InsightItem[];
  watchItems: InsightItem[];
  normalItems: InsightItem[];
  language: LanguageCode;
}

interface ColumnConfig {
  key: 'critical' | 'watch' | 'normal';
  title: string;
  subtitle: string;
  emptyText: string;
  items: InsightItem[];
  icon: typeof AlertCircle;
  headerBg: string;
  headerText: string;
  iconColor: string;
  cardBorder: string;
  quoteBg: string;
  countText: string;
}

export function InsightGrid({
  criticalAlerts,
  watchItems,
  normalItems,
  language,
}: InsightGridProps) {
  const labels = UI_LABELS[language];

  const columns: ColumnConfig[] = [
    {
      key: 'critical',
      title: labels.criticalTitle,
      subtitle: labels.criticalSubtitle,
      emptyText: labels.criticalEmpty,
      items: criticalAlerts,
      icon: AlertCircle,
      headerBg: 'bg-red-50/90',
      headerText: 'text-red-900',
      iconColor: 'text-red-700',
      cardBorder: 'border-red-200/80',
      quoteBg: 'bg-red-50/60 text-red-900',
      countText: 'text-red-800',
    },
    {
      key: 'watch',
      title: labels.watchTitle,
      subtitle: labels.watchSubtitle,
      emptyText: labels.watchEmpty,
      items: watchItems,
      icon: AlertTriangle,
      headerBg: 'bg-amber-50/90',
      headerText: 'text-amber-900',
      iconColor: 'text-amber-700',
      cardBorder: 'border-amber-200/80',
      quoteBg: 'bg-amber-50/60 text-amber-900',
      countText: 'text-amber-800',
    },
    {
      key: 'normal',
      title: labels.normalTitle,
      subtitle: labels.normalSubtitle,
      emptyText: labels.normalEmpty,
      items: normalItems,
      icon: CheckCircle2,
      headerBg: 'bg-emerald-50/90',
      headerText: 'text-emerald-900',
      iconColor: 'text-emerald-700',
      cardBorder: 'border-emerald-200/80',
      quoteBg: 'bg-emerald-50/60 text-emerald-900',
      countText: 'text-emerald-800',
    },
  ];

  return (
    <section
      aria-label="Document Insights"
      className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start"
    >
      {columns.map((col, colIdx) => {
        const Icon = col.icon;
        return (
          <div
            key={col.key}
            className={`stagger-card bg-white border ${col.cardBorder} rounded-2xl overflow-hidden flex flex-col`}
            style={{ '--stagger-delay': `${120 + colIdx * 40}ms` } as React.CSSProperties}
          >
            <div className={`${col.headerBg} px-5 py-4 border-b ${col.cardBorder}`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${col.iconColor}`} aria-hidden="true" />
                  <h2 className={`text-base font-bold leading-snug ${col.headerText}`}>
                    {col.title}
                  </h2>
                </div>
                <span className={`text-sm font-semibold font-mono tabular-nums shrink-0 ${col.countText}`}>
                  {col.items.length}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 pl-7.5">{col.subtitle}</p>
            </div>

            <div className="divide-y divide-slate-100">
              {col.items.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500 leading-relaxed">
                  {col.emptyText}
                </p>
              ) : (
                col.items.map((item, idx) => (
                  <article key={`${col.key}-${idx}`} className="px-5 py-4">
                    <h3 className="text-sm font-semibold text-navy-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {item.detail}
                    </p>
                    {item.sourceQuote && (
                      <div
                        className={`mt-2.5 px-3 py-2 rounded-lg text-xs font-mono leading-relaxed break-words ${col.quoteBg}`}
                      >
                        <span className="font-sans font-semibold mr-1.5 opacity-80">
                          {labels.sourceExcerptLabel}:
                        </span>
                        <span className="tabular-nums">{item.sourceQuote}</span>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
