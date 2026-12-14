import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, Map as MapIcon, BarChart2 } from 'lucide-react';
import { DistrictIndicatorSet, DistrictRecord } from '../types';

interface Props {
  districts: DistrictRecord[];
}

const INDICATOR_OPTIONS: { key: keyof DistrictIndicatorSet; label: string; higherIsConcern: boolean }[] = [
  { key: 'women_anaemic', label: 'Women Anaemia (15–49 yrs, %)', higherIsConcern: true },
  { key: 'anc4', label: 'Mothers with 4+ ANC Visits (%)', higherIsConcern: false },
  { key: 'cervical_screening', label: 'Cervical Screening (30–49 yrs, %)', higherIsConcern: false },
  { key: 'breast_screening', label: 'Breast Examination (30–49 yrs, %)', higherIsConcern: false },
  { key: 'csection', label: 'Caesarean Section Births (%)', higherIsConcern: true },
  { key: 'blood_sugar_high', label: 'Elevated Blood Sugar Women (%)', higherIsConcern: true },
  { key: 'hypertension', label: 'Hypertension Women (%)', higherIsConcern: true },
  { key: 'menstrual_hygiene', label: 'Hygienic Menstrual Protection (%)', higherIsConcern: false },
];

export const TamilNaduDistrictInsights: React.FC<Props> = ({ districts }) => {
  const [selectedKey, setSelectedKey] = useState<keyof DistrictIndicatorSet>('women_anaemic');
  const [viewMode, setViewMode] = useState<'grid' | 'chart'>('grid');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictRecord | null>(
    districts.find((d) => d.id === 'chennai') || districts[0]
  );

  const meta = INDICATOR_OPTIONS.find((o) => o.key === selectedKey) || INDICATOR_OPTIONS[0];

  const colorForValue = (val: number | undefined, available: boolean) => {
    if (!available || val === undefined) {
      return 'bg-slate-100 text-slate-500 border-dashed border-slate-300';
    }
    if (meta.higherIsConcern) {
      if (val >= 58) return 'bg-[#F7D8E6] text-[#831843] border-rose-300';
      if (val >= 48) return 'bg-[#E9DDFC] text-[#4C1D95] border-violet-300';
      return 'bg-[#DDF3EA] text-[#065F46] border-emerald-300';
    } else {
      if (val >= 85 || (selectedKey.includes('screening') && val >= 14)) {
        return 'bg-[#DDF3EA] text-[#065F46] border-emerald-300';
      }
      if (val >= 65 || (selectedKey.includes('screening') && val >= 7)) {
        return 'bg-[#E9DDFC] text-[#4C1D95] border-violet-300';
      }
      return 'bg-[#F7D8E6] text-[#831843] border-rose-300';
    }
  };

  const chartDistricts = useMemo(() => {
    return districts
      .filter((d) => d.data_available && d.nfhs5)
      .map((d) => ({
        name: d.name,
        value: d.nfhs5![selectedKey],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);
  }, [districts, selectedKey]);

  return (
    <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                District-Wise Health Insights (38 Districts)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              NFHS-5 (2019–21) verified data for 32 districts; 6 newly formed districts awaiting split
            </p>
          </div>

          <div className="flex items-center rounded-xl bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                viewMode === 'grid' ? 'bg-white text-[#073B45] shadow-xs' : 'text-slate-600'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              District Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                viewMode === 'chart' ? 'bg-white text-[#073B45] shadow-xs' : 'text-slate-600'
              }`}
            >
              <BarChart2 className="h-3.5 w-3.5" />
              Top 12 Chart
            </button>
          </div>
        </div>

        <div className="mt-3">
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value as keyof DistrictIndicatorSet)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#172554] focus:border-[#073B45] focus:outline-none"
            aria-label="Select district indicator"
          >
            {INDICATOR_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {viewMode === 'grid' ? (
          <div className="mt-3.5 grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-[235px] overflow-y-auto pr-1">
            {districts.map((d) => {
              const val = d.nfhs5?.[selectedKey];
              const active = selectedDistrict?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDistrict(d)}
                  className={`rounded-xl border px-2 py-1.5 text-left transition-all ${colorForValue(
                    val,
                    d.data_available
                  )} ${active ? 'ring-2 ring-[#073B45] scale-[1.02]' : 'hover:opacity-90'}`}
                >
                  <div className="text-[10.5px] font-bold truncate">{d.name}</div>
                  <div className="text-[11px] font-semibold">
                    {d.data_available && val !== undefined ? `${val}%` : 'Awaiting'}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartDistricts} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 10.5, fill: '#172554' }} />
                <Tooltip formatter={(v: number) => [`${v}%`, meta.label]} />
                <Bar dataKey="value" fill="#073B45" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Selected District Pop-up Summary */}
      {selectedDistrict && (
        <div className="mt-3.5 rounded-xl bg-gradient-to-r from-[#F8FAFC] to-[#E9DDFC]/35 p-3 ring-1 ring-slate-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[#073B45]">{selectedDistrict.name} District</span>
              <span className="ml-2 text-[11px] text-slate-500">({selectedDistrict.region} TN)</span>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                selectedDistrict.data_available
                  ? 'bg-[#DDF3EA] text-[#073B45]'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {selectedDistrict.data_available ? 'NFHS-5 Verified' : 'Awaiting Disaggregated Data'}
            </span>
          </div>

          {selectedDistrict.data_available && selectedDistrict.nfhs5 ? (
            <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg bg-white px-2 py-1.5">
                <div className="text-slate-500">Anaemia</div>
                <div className="font-bold text-[#172554]">{selectedDistrict.nfhs5.women_anaemic}%</div>
              </div>
              <div className="rounded-lg bg-white px-2 py-1.5">
                <div className="text-slate-500">4+ ANC Visits</div>
                <div className="font-bold text-[#172554]">{selectedDistrict.nfhs5.anc4}%</div>
              </div>
              <div className="rounded-lg bg-white px-2 py-1.5">
                <div className="text-slate-500">Cervical Screen</div>
                <div className="font-bold text-[#172554]">{selectedDistrict.nfhs5.cervical_screening}%</div>
              </div>
            </div>
          ) : (
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-600">
              <Info className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>{selectedDistrict.note}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
