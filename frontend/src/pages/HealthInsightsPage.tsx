import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Download, Filter, TrendingUp } from 'lucide-react';
import { Layout } from '../components/Layout';
import { DISTRICTS, STATE_INDICATORS } from '../data/verifiedData';
import { downloadAsCsv } from '../services/api';

export const HealthInsightsPage: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState<'all' | 'nfhs6' | 'nfhs5' | 'nfhs4'>('all');
  const [districtAId, setDistrictAId] = useState('chennai');
  const [districtBId, setDistrictBId] = useState('perambalur');
  const [sourceFilter, setSourceFilter] = useState('All');

  const availableDistricts = useMemo(() => DISTRICTS.filter((d) => d.data_available), []);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(STATE_INDICATORS.map((s) => s.category)))],
    []
  );

  const filteredIndicators = useMemo(() => {
    return STATE_INDICATORS.filter((ind) => {
      if (categoryFilter !== 'All' && ind.category !== categoryFilter) return false;
      if (sourceFilter === 'NFHS-6' && !ind.nfhs6_2023_24) return false;
      if (sourceFilter === 'NFHS-5' && !ind.nfhs5_2019_21) return false;
      return true;
    });
  }, [categoryFilter, sourceFilter]);

  const urbanRuralData = useMemo(() => {
    return STATE_INDICATORS.filter((ind) => ind.nfhs6_2023_24)
      .slice(0, 8)
      .map((ind) => ({
        name: ind.name.length > 26 ? `${ind.name.slice(0, 24)}…` : ind.name,
        fullName: ind.name,
        Urban: ind.nfhs6_2023_24!.urban,
        Rural: ind.nfhs6_2023_24!.rural,
        Total: ind.nfhs6_2023_24!.total,
      }));
  }, []);

  const historicalTrendData = useMemo(() => {
    const keys = ['anc_4_visits', 'ifa_100_days', 'institutional_births', 'caesarean_section', 'women_bmi_overweight', 'menstrual_hygiene'];
    return STATE_INDICATORS.filter((s) => keys.includes(s.id)).map((s) => ({
      name: s.name.split(' ').slice(0, 4).join(' '),
      fullName: s.name,
      'NFHS-4 (2015–16)': s.nfhs4_2015_16,
      'NFHS-5 (2019–21)': s.nfhs5_2019_21?.total ?? null,
      'NFHS-6 (2023–24)': s.nfhs6_2023_24?.total ?? null,
    }));
  }, []);

  const districtComparisonData = useMemo(() => {
    const dA = availableDistricts.find((d) => d.id === districtAId);
    const dB = availableDistricts.find((d) => d.id === districtBId);
    if (!dA?.nfhs5 || !dB?.nfhs5) return [];
    return [
      { metric: 'Women Anaemia (%)', [dA.name]: dA.nfhs5.women_anaemic, [dB.name]: dB.nfhs5.women_anaemic },
      { metric: '4+ ANC Visits (%)', [dA.name]: dA.nfhs5.anc4, [dB.name]: dB.nfhs5.anc4 },
      { metric: '100+ Days IFA (%)', [dA.name]: dA.nfhs5.ifa_100, [dB.name]: dB.nfhs5.ifa_100 },
      { metric: 'C-Section (%)', [dA.name]: dA.nfhs5.csection, [dB.name]: dB.nfhs5.csection },
      { metric: 'Cervical Screening (%)', [dA.name]: dA.nfhs5.cervical_screening, [dB.name]: dB.nfhs5.cervical_screening },
      { metric: 'Breast Exam (%)', [dA.name]: dA.nfhs5.breast_screening, [dB.name]: dB.nfhs5.breast_screening },
      { metric: 'Overweight/Obese (%)', [dA.name]: dA.nfhs5.bmi_overweight, [dB.name]: dB.nfhs5.bmi_overweight },
    ];
  }, [availableDistricts, districtAId, districtBId]);

  const dAName = availableDistricts.find((d) => d.id === districtAId)?.name || 'District A';
  const dBName = availableDistricts.find((d) => d.id === districtBId)?.name || 'District B';

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#172554]">
              Women&apos;s Health Insights – Tamil Nadu Analytics
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              State-level trends (NFHS-4, NFHS-5, NFHS-6), urban–rural disparities, and 32-district comparisons.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadAsCsv(
                'tn_womens_health_state_indicators.csv',
                filteredIndicators.map((i) => ({
                  Indicator: i.name,
                  Category: i.category,
                  Unit: i.unit,
                  NFHS4_Total: i.nfhs4_2015_16 ?? 'N/A',
                  NFHS5_Total: i.nfhs5_2019_21?.total ?? 'N/A',
                  NFHS6_Total: i.nfhs6_2023_24?.total ?? 'N/A',
                  Source: i.source_note,
                }))
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C5260] transition-colors"
          >
            <Download className="h-4 w-4" />
            Download State Indicators CSV
          </button>
        </div>

        {/* Filters */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mb-1">
              <Filter className="h-3 w-3" /> Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Survey Wave</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value as typeof yearFilter)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Waves (2015–2024)</option>
              <option value="nfhs6">NFHS-6 (2023–24)</option>
              <option value="nfhs5">NFHS-5 (2019–21)</option>
              <option value="nfhs4">NFHS-4 (2015–16)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Data Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="All">All Verified Sources</option>
              <option value="NFHS-6">NFHS-6 Key Indicators</option>
              <option value="NFHS-5">NFHS-5 Compendium</option>
            </select>
          </div>

          <div className="rounded-xl bg-[#FDF2F7] px-3 py-2 ring-1 ring-rose-200/60">
            <div className="text-[10.5px] font-bold text-rose-800">Key Awareness Gap (NFHS-5)</div>
            <div className="text-xs font-semibold text-[#172554] mt-0.5">
              Only 9.8% Cervical &amp; 5.6% Breast Screening
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Urban vs Rural NFHS-6 */}
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <h3 className="text-sm font-bold text-[#172554]">
            NFHS-6 (2023–24) Urban vs Rural Tamil Nadu Comparison
          </h3>
          <p className="text-[11px] text-slate-500 mb-3">
            Unit: Percentage (%) • Source: MoHFW NFHS-6 Key Indicators (2024)
          </p>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={urbanRuralData} margin={{ top: 8, right: 8, left: -15, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={55} interval={0} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} />
                <Tooltip labelFormatter={(_, p) => p?.[0]?.payload?.fullName} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Urban" fill="#073B45" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Rural" fill="#14B8A6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Trend */}
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#073B45]" />
            <h3 className="text-sm font-bold text-[#172554]">
              Historical Progression: NFHS-4 → NFHS-5 → NFHS-6
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            Unit: Percentage (%) • Source: MoHFW Tamil Nadu State Fact Sheets (2016, 2021, 2024)
          </p>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalTrendData} margin={{ top: 8, right: 12, left: -15, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-12} textAnchor="end" height={52} interval={0} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} />
                <Tooltip labelFormatter={(_, p) => p?.[0]?.payload?.fullName} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="NFHS-4 (2015–16)" stroke="#A78BFA" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="NFHS-5 (2019–21)" stroke="#EC4899" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="NFHS-6 (2023–24)" stroke="#073B45" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Head-to-head District Comparison */}
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#172554]">Head-to-Head District Comparison (NFHS-5)</h3>
            <p className="text-xs text-slate-500">
              Unit: Percentage (%) • Source: NFHS-5 District Fact Sheets (2019–21)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={districtAId}
              onChange={(e) => setDistrictAId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
            >
              {availableDistricts.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <span className="text-xs font-bold text-slate-400">vs</span>
            <select
              value={districtBId}
              onChange={(e) => setDistrictBId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
            >
              {availableDistricts.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-[270px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={districtComparisonData} margin={{ top: 10, right: 16, left: -12, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey={dAName} fill="#073B45" radius={[6, 6, 0, 0]} />
              <Bar dataKey={dBName} fill="#F472B6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* State Indicators Reference Table */}
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <h3 className="text-base font-bold text-[#172554] mb-3">
          Verified State Indicators Table ({filteredIndicators.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-2.5 pr-3">Indicator</th>
                <th className="py-2.5 px-3">Category</th>
                {(yearFilter === 'all' || yearFilter === 'nfhs4') && <th className="py-2.5 px-3">NFHS-4</th>}
                {(yearFilter === 'all' || yearFilter === 'nfhs5') && <th className="py-2.5 px-3">NFHS-5 (Total)</th>}
                {(yearFilter === 'all' || yearFilter === 'nfhs6') && <th className="py-2.5 px-3">NFHS-6 (Total)</th>}
                <th className="py-2.5 pl-3">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIndicators.map((ind) => (
                <tr key={ind.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-semibold text-[#172554]">{ind.name}</td>
                  <td className="py-2.5 px-3 text-slate-600">{ind.category}</td>
                  {(yearFilter === 'all' || yearFilter === 'nfhs4') && (
                    <td className="py-2.5 px-3">{ind.nfhs4_2015_16 !== null ? `${ind.nfhs4_2015_16}%` : '—'}</td>
                  )}
                  {(yearFilter === 'all' || yearFilter === 'nfhs5') && (
                    <td className="py-2.5 px-3 font-semibold">
                      {ind.nfhs5_2019_21 ? `${ind.nfhs5_2019_21.total}%` : '—'}
                    </td>
                  )}
                  {(yearFilter === 'all' || yearFilter === 'nfhs6') && (
                    <td className="py-2.5 px-3 font-bold text-[#073B45]">
                      {ind.nfhs6_2023_24 ? (
                        `${ind.nfhs6_2023_24.total}%`
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-slate-400">
                          <AlertCircle className="h-3 w-3" /> Not in sheet
                        </span>
                      )}
                    </td>
                  )}
                  <td className="py-2.5 pl-3 text-[11px] text-slate-500">{ind.source_note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
