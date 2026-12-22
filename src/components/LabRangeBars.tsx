import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import type { LabMarkerItem, LabMarkerStatus, LanguageCode } from '../shared/types';
import { computeLabMarkerGeometry } from '../shared/helpers';
import { UI_LABELS } from '../utils/uiLabels';

interface LabRangeBarsProps {
  markers: LabMarkerItem[];
  language: LanguageCode;
  baseDelayMs?: number;
}

function getStatusMeta(status: LabMarkerStatus, labels: (typeof UI_LABELS)['en']) {
  switch (status) {
    case 'HIGH':
      return {
        label: labels.statusHigh,
        textClass: 'text-red-800',
        dotClass: 'bg-red-600',
        valueClass: 'text-red-900',
      };
    case 'LOW':
      return {
        label: labels.statusLow,
        textClass: 'text-amber-800',
        dotClass: 'bg-amber-600',
        valueClass: 'text-amber-900',
      };
    case 'BORDERLINE':
      return {
        label: labels.statusBorderline,
        textClass: 'text-amber-800',
        dotClass: 'bg-amber-500',
        valueClass: 'text-amber-900',
      };
    default:
      return {
        label: labels.statusNormal,
        textClass: 'text-emerald-800',
        dotClass: 'bg-emerald-600',
        valueClass: 'text-emerald-900',
      };
  }
}

export function LabRangeBars({
  markers,
  language,
  baseDelayMs = 80,
}: LabRangeBarsProps) {
  const [mounted, setMounted] = useState(false);
  const labels = UI_LABELS[language];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setMounted(true);
      return;
    }
    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        setMounted(true);
      });
      return () => window.cancelAnimationFrame(raf2);
    });
    return () => window.cancelAnimationFrame(raf1);
  }, [markers]);

  if (!markers || markers.length === 0) return null;

  return (
    <section
      aria-label={labels.labRangesTitle}
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden stagger-card"
      style={{ '--stagger-delay': `${baseDelayMs}ms` } as React.CSSProperties}
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-bold text-navy-900 leading-snug">
              {labels.labRangesTitle}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 pl-7">
            {labels.labRangesSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 pl-7 sm:pl-0">
          <span className="inline-block w-3 h-2 rounded-xs bg-emerald-200 border border-emerald-300" aria-hidden="true" />
          <span>{labels.normalRangeLabel}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-100">
        {markers.map((marker, idx) => {
          const geometry = computeLabMarkerGeometry(marker);
          const meta = getStatusMeta(marker.status, labels);
          const barDelay = `${Math.min(idx * 45, 270)}ms`;

          return (
            <div key={`${marker.name}-${idx}`} className="bg-white px-5 sm:px-6 py-4 space-y-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 truncate">{marker.name}</p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {labels.normalRangeLabel}: {marker.displayRange}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-sm font-bold font-mono tabular-nums ${meta.valueClass}`}>
                    {marker.value} {marker.unit}
                  </p>
                  <p className={`text-xs font-semibold ${meta.textClass}`}>{meta.label}</p>
                </div>
              </div>

              {/* GPU-composited sliding marker track */}
              <div
                className="relative h-5 flex items-center"
                role="img"
                aria-label={`${marker.name}: ${marker.value} ${marker.unit}, ${meta.label}, normal range ${marker.displayRange}`}
              >
                <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="absolute inset-y-0 bg-emerald-200/90"
                    style={{
                      left: `${geometry.normalStartPct}%`,
                      width: `${geometry.normalWidthPct}%`,
                    }}
                  />
                </div>
                <div
                  className="lab-marker-rail absolute inset-y-0 left-0 right-0 flex items-center pointer-events-none"
                  style={{
                    transform: `translate3d(${mounted ? geometry.markerPct : 0}%, 0, 0)`,
                    transitionDelay: barDelay,
                  }}
                >
                  <span
                    className={`-ml-[7px] w-3.5 h-3.5 rounded-full ring-2 ring-white shadow-sm ${meta.dotClass}`}
                  />
                </div>
              </div>

              {marker.plainNote && (
                <p className="text-xs text-slate-600 leading-relaxed">{marker.plainNote}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
