import React from 'react';
import { Activity, BookOpen, Database, MapPin } from 'lucide-react';
import { KpiMetric } from '../types';

interface KpiCardsProps {
  kpis: KpiMetric[];
  loading?: boolean;
}

const themeMap = {
  pink: {
    bg: 'bg-gradient-to-br from-[#F7D8E6]/85 via-[#FDF2F7] to-white',
    iconBg: 'bg-white/90 text-rose-600',
    ring: 'ring-rose-200/60',
  },
  mint: {
    bg: 'bg-gradient-to-br from-[#DDF3EA]/90 via-[#EFFAF5] to-white',
    iconBg: 'bg-white/90 text-emerald-700',
    ring: 'ring-emerald-200/60',
  },
  lavender: {
    bg: 'bg-gradient-to-br from-[#E9DDFC]/85 via-[#F5F0FE] to-white',
    iconBg: 'bg-white/90 text-violet-700',
    ring: 'ring-violet-200/60',
  },
  sky: {
    bg: 'bg-gradient-to-br from-[#DBEAFE]/80 via-[#F0F7FF] to-white',
    iconBg: 'bg-white/90 text-sky-700',
    ring: 'ring-sky-200/60',
  },
};

const iconMap = {
  activity: Activity,
  map: MapPin,
  book: BookOpen,
  database: Database,
};

export const KpiCards: React.FC<KpiCardsProps> = ({ kpis, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white p-5 shadow-card animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const style = themeMap[kpi.theme];
        const Icon = iconMap[kpi.iconName];
        const displayValue =
          kpi.value === null || kpi.value === undefined || kpi.value === ''
            ? kpi.statusLabel || 'Awaiting Data'
            : kpi.value;

        return (
          <div
            key={kpi.id}
            className={`rounded-2xl p-5 shadow-card ring-1 ${style.bg} ${style.ring} transition-transform hover:-translate-y-0.5`}
          >
            <div className="flex items-start gap-3.5">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-xs ${style.iconBg}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-slate-700 leading-snug">{kpi.label}</div>
                <div className="mt-1 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#172554]">
                  {displayValue}
                </div>
                <div className="mt-1 text-[11.5px] text-slate-600 truncate" title={kpi.sublabel}>
                  {kpi.sublabel}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};
