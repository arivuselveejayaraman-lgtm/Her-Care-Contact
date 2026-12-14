import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Download, Info } from 'lucide-react';
import { DistrictRecord, StateIndicator } from '../types';
import { downloadAsCsv } from '../services/api';

interface Props {
  indicators: StateIndicator[];
  districts: DistrictRecord[];
}

const CATEGORIES = [
  'All Categories',
  'Maternal Health',
  'Anaemia',
  'Preventive Screening',
  'Service Utilisation',
  'Nutrition & NCDs',
  'Reproductive & Menstrual Health',
];

export const WomenHealthSnapshotChart: React.FC<Props> = ({ indicators, districts }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedWave, setSelectedWave] = useState<'compare' | 'nfhs6' | 'nfhs5' | 'nfhs4'>('compare');
  const [compareDistrictId, setCompareDistrictId] = useState<string>('none');

  const availableDistricts = useMemo(() => districts.filter((d) => d.data_available), [districts]);
  const selectedDistrict = useMemo(
    () => availableDistricts.find((d) => d.id === compareDistrictId) || null,
    [availableDistricts, compareDistrictId]
  );

  const chartData = useMemo(() => {
    const filtered =
      selectedCategory === 'All Categories'
        ? indicators.filter((ind) =>
            [
              'women_anaemia_all',
              'anc_4_visits',
              'ifa_100_days',
              'institutional_births',
              'cervical_cancer_screening',
              'menstrual_hygiene',
              'women_bmi_overweight',
              'women_high_blood_sugar',
            ].includes(ind.id)
          )
        : indicators.filter((ind) => ind.category === selectedCategory);

    return filtered.map((ind) => {
      const shortName =
        ind.name.length > 32 ? `${ind.name.slice(0, 30)}…` : ind.name;

      // Optional district value mapping for supported NFHS-5 indicators
      let districtVal: number | null = null;
      if (selectedDistrict?.nfhs5) {
        const m = selectedDistrict.nfhs5;
        const map: Record<string, number> = {
          women_anaemia_all: m.women_anaemic,
          anc_4_visits: m.anc4,
          anc_first_trimester: m.anc_1st_trimester,
          ifa_100_days: m.ifa_100,
          postnatal_care_2days: m.postnatal_2days,
          institutional_births: m.institutional_births,
          caesarean_section: m.csection,
          cervical_cancer_screening: m.cervical_screening,
          breast_cancer_screening: m.breast_screening,
          menstrual_hygiene: m.menstrual_hygiene,
          family_planning_any: m.fp_any,
          women_bmi_underweight: m.bmi_underweight,
          women_bmi_overweight: m.bmi_overweight,
          women_high_blood_sugar: m.blood_sugar_high,
          women_hypertension: m.hypertension,
          health_insurance_household: m.health_insurance,
        };
        if (ind.id in map) districtVal = map[ind.id];
      }

      return {
        id: ind.id,
        name: shortName,
        fullName: ind.name,
        unit: ind.unit,
        source: ind.source_note,
        'NFHS-4 (2015–16)': ind.nfhs4_2015_16,
        'NFHS-5 (2019–21)': ind.nfhs5_2019_21?.total ?? null,
        'NFHS-6 (2023–24)': ind.nfhs6_2023_24?.total ?? null,
        ...(selectedDistrict ? { [`${selectedDistrict.name} (NFHS-5)`]: districtVal } : {}),
      };
    });
  }, [indicators, selectedCategory, selectedDistrict]);

  const handleDownload = () => {
    downloadAsCsv(
      `tamil_nadu_womens_health_snapshot_${selectedWave}.csv`,
      chartData.map((row) => ({ ...row }))
    );
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-base sm:text-lg font-bold text-[#172554]">
                Women&apos;s Health Snapshot – Tamil Nadu
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Verified State Percentages (%) across NFHS-4, NFHS-5 &amp; NFHS-6 • Source: MoHFW / IIPS
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#073B45] hover:bg-[#DDF3EA]/60 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#172554] focus:border-[#073B45] focus:outline-none"
            aria-label="Filter by indicator category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={selectedWave}
            onChange={(e) => setSelectedWave(e.target.value as typeof selectedWave)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#172554] focus:border-[#073B45] focus:outline-none"
            aria-label="Filter by survey year"
          >
            <option value="compare">Compare NFHS-4, 5 &amp; 6</option>
            <option value="nfhs6">NFHS-6 (2023–24)</option>
            <option value="nfhs5">NFHS-5 (2019–21)</option>
            <option value="nfhs4">NFHS-4 (2015–16)</option>
          </select>

          <select
            value={compareDistrictId}
            onChange={(e) => setCompareDistrictId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-[#172554] focus:border-[#073B45] focus:outline-none"
            aria-label="Compare with district"
          >
            <option value="none">State Average Only</option>
            {availableDistricts.map((d) => (
              <option key={d.id} value={d.id}>
                Compare: {d.name} (NFHS-5)
              </option>
            ))}
          </select>
        </div>

        {/* Recharts BarChart */}
        <div className="mt-4 h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10.5, fill: '#475569' }}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={52}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#475569' }}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px rgba(7,59,69,0.1)',
                }}
                formatter={(value: unknown, name: string) =>
                  value === null || value === undefined ? ['Not in sheet', name] : [`${value}%`, name]
                }
                labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || _label}
              />
              <Legend wrapperStyle={{ fontSize: '11.5px', paddingTop: '6px' }} />

              {(selectedWave === 'compare' || selectedWave === 'nfhs4') && (
                <Bar dataKey="NFHS-4 (2015–16)" fill="#C4B5FD" radius={[6, 6, 0, 0]} maxBarSize={24} />
              )}
              {(selectedWave === 'compare' || selectedWave === 'nfhs5') && (
                <Bar dataKey="NFHS-5 (2019–21)" fill="#F4A7C3" radius={[6, 6, 0, 0]} maxBarSize={24} />
              )}
              {(selectedWave === 'compare' || selectedWave === 'nfhs6') && (
                <Bar dataKey="NFHS-6 (2023–24)" fill="#14B8A6" radius={[6, 6, 0, 0]} maxBarSize={24} />
              )}
              {selectedDistrict && (
                <Bar
                  dataKey={`${selectedDistrict.name} (NFHS-5)`}
                  fill="#073B45"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={24}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
        <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#073B45]" />
        <span>
          All values are verified percentages (%) from official MoHFW NFHS fact sheets. Blank NFHS-6 bars indicate indicators omitted from the 3-page NFHS-6 TN key indicator release (such as anaemia and cancer screening).
        </span>
      </div>
    </div>
  );
};
