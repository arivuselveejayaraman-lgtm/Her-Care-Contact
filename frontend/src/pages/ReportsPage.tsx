import React from 'react';
import { Download, FileSpreadsheet, Info } from 'lucide-react';
import { Layout } from '../components/Layout';
import { ReportsTable } from '../components/ReportsTable';
import { DISTRICTS, REPORTS_DATA, STATE_INDICATORS } from '../data/verifiedData';
import { downloadAsCsv } from '../services/api';

export const ReportsPage: React.FC = () => {
  const exportFullDistrictDataset = () => {
    const rows = DISTRICTS.map((d) => ({
      District: d.name,
      Region: d.region,
      Data_Available: d.data_available ? 'Verified NFHS-5' : `Awaiting (${d.parent_district || ''})`,
      Women_Anaemia_Pct: d.nfhs5?.women_anaemic ?? 'N/A',
      ANC_4_Visits_Pct: d.nfhs5?.anc4 ?? 'N/A',
      IFA_100_Days_Pct: d.nfhs5?.ifa_100 ?? 'N/A',
      Institutional_Births_Pct: d.nfhs5?.institutional_births ?? 'N/A',
      CSection_Pct: d.nfhs5?.csection ?? 'N/A',
      Cervical_Screening_Pct: d.nfhs5?.cervical_screening ?? 'N/A',
      Breast_Examination_Pct: d.nfhs5?.breast_screening ?? 'N/A',
      Menstrual_Hygiene_Pct: d.nfhs5?.menstrual_hygiene ?? 'N/A',
      Blood_Sugar_High_Pct: d.nfhs5?.blood_sugar_high ?? 'N/A',
      Hypertension_Pct: d.nfhs5?.hypertension ?? 'N/A',
    }));
    downloadAsCsv('tamil_nadu_38_districts_nfhs5_verified.csv', rows);
  };

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                Reports &amp; Analytical Dataset Inventory
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Audit source coverage, verification status, methodological limitations, and download structured datasets.
            </p>
          </div>
          <button
            type="button"
            onClick={exportFullDistrictDataset}
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C5260]"
          >
            <Download className="h-4 w-4" />
            Export All 38 Districts (Excel/CSV)
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#FDF2F7] p-3.5">
            <div className="text-[11px] font-bold text-rose-800">State-Level Indicators</div>
            <div className="mt-1 text-xl font-extrabold text-[#172554]">{STATE_INDICATORS.length}</div>
            <div className="text-[11px] text-slate-600">NFHS-4, NFHS-5 &amp; NFHS-6 verified series</div>
          </div>
          <div className="rounded-xl bg-[#EFFAF5] p-3.5">
            <div className="text-[11px] font-bold text-emerald-800">Disaggregated Districts</div>
            <div className="mt-1 text-xl font-extrabold text-[#172554]">
              {DISTRICTS.filter((d) => d.data_available).length} / {DISTRICTS.length}
            </div>
            <div className="text-[11px] text-slate-600">32 NFHS-5 fact sheets + 6 newer districts noted</div>
          </div>
          <div className="rounded-xl bg-[#F5F0FE] p-3.5">
            <div className="text-[11px] font-bold text-violet-800">Connected Reports</div>
            <div className="mt-1 text-xl font-extrabold text-[#172554]">{REPORTS_DATA.length}</div>
            <div className="text-[11px] text-slate-600">With full provenance &amp; limitations</div>
          </div>
        </div>
      </div>

      <ReportsTable reports={REPORTS_DATA} compact={false} />

      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 space-y-3">
        <h3 className="text-sm font-bold text-[#172554] flex items-center gap-2">
          <Info className="h-4 w-4 text-[#073B45]" />
          Data Provenance &amp; Methodological Limitations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {REPORTS_DATA.map((rep) => (
            <div key={rep.id} className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/60">
              <div className="text-xs font-bold text-[#073B45]">{rep.name}</div>
              <div className="mt-1 text-[11px] text-slate-600">
                <strong>Source:</strong> {rep.dataSource} ({rep.publicationYear})
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                <strong>Limitations:</strong> {rep.limitations}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
