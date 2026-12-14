import React, { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, FileCheck2, Landmark, Search } from 'lucide-react';
import { Layout } from '../components/Layout';
import { GOVERNMENT_SCHEMES } from '../data/verifiedData';

const CATEGORIES = ['All', 'Maternal', 'Nutrition', 'Insurance', 'Adolescent & Preventive'] as const;

export const SchemesPage: React.FC = () => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return GOVERNMENT_SCHEMES.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.level.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Landmark className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                Verified Government Healthcare Schemes (Tamil Nadu &amp; India)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Official maternal, nutritional, insurance, and preventive screening schemes with application steps and source portals.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search schemes (e.g., MRMBS, CMCHIS)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:border-[#073B45] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-[#073B45] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-[#DDF3EA]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((scheme) => (
          <div
            key={scheme.id}
            className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#E9DDFC] px-2.5 py-0.5 text-[11px] font-bold text-[#073B45]">
                  {scheme.level} • {scheme.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified: {scheme.sourceVerificationDate}
                </span>
              </div>

              <h3 className="text-base font-bold text-[#172554]">{scheme.name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{scheme.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-[#FDF2F7] p-3">
                  <div className="text-[11px] font-bold text-[#073B45]">Eligibility</div>
                  <ul className="mt-1.5 space-y-1 text-[11.5px] text-slate-700 list-disc pl-4">
                    {scheme.eligibility.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#EFFAF5] p-3">
                  <div className="text-[11px] font-bold text-[#073B45]">Benefits</div>
                  <ul className="mt-1.5 space-y-1 text-[11.5px] text-slate-700 list-disc pl-4">
                    {scheme.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#172554]">Application Procedure</div>
                <ol className="mt-1 space-y-1 text-xs text-slate-600 list-decimal pl-4">
                  {scheme.applicationProcedure.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#172554] flex items-center gap-1">
                  <FileCheck2 className="h-3.5 w-3.5 text-[#073B45]" /> Required Documents
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {scheme.requiredDocuments.map((doc, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              {scheme.isDemoNote ? (
                <span className="text-[10.5px] text-amber-800">{scheme.isDemoNote}</span>
              ) : (
                <span className="text-[10.5px] text-slate-500">Official Government Portal</span>
              )}
              <a
                href={scheme.officialLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B45] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0C5260] transition-colors"
              >
                Visit Official Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
};
