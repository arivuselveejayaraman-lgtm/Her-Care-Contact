import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { HEALTH_TOPICS } from '../data/verifiedData';

const badgeTheme = {
  pink: 'bg-[#F7D8E6]/70 text-[#831843] border-rose-200',
  lavender: 'bg-[#E9DDFC]/75 text-[#4C1D95] border-violet-200',
  mint: 'bg-[#DDF3EA]/80 text-[#065F46] border-emerald-200',
  sky: 'bg-sky-100/80 text-sky-900 border-sky-200',
};

export const HealthTopicsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchQuery, setSearchQuery] = useState('');

  const selectedTopic = useMemo(
    () => (slug ? HEALTH_TOPICS.find((t) => t.slug === slug) : undefined),
    [slug]
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return HEALTH_TOPICS;
    return HEALTH_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.introduction.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (selectedTopic) {
    return (
      <Layout>
        <div className="space-y-5">
          <Link
            to="/topics"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#073B45] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Health Topics Library
          </Link>

          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/70">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-bold ${
                    badgeTheme[selectedTopic.theme]
                  }`}
                >
                  {selectedTopic.category}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-[#172554]">
                  {selectedTopic.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{selectedTopic.subtitle}</p>
              </div>
              <div className="rounded-xl bg-[#DDF3EA]/60 px-3 py-2 text-[11px] font-semibold text-[#073B45] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Evidence-Based Awareness (Not a Diagnosis)
              </div>
            </div>

            {selectedTopic.tnContext && (
              <div className="mt-4 rounded-xl bg-gradient-to-r from-[#E9DDFC]/50 to-[#F7D8E6]/40 p-4 text-xs text-[#172554] ring-1 ring-violet-200/60">
                <strong className="text-[#073B45]">Tamil Nadu Public Health Context: </strong>
                {selectedTopic.tnContext}
              </div>
            )}

            <div className="mt-5">
              <h3 className="text-sm font-bold text-[#073B45] uppercase tracking-wider">Introduction</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{selectedTopic.introduction}</p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#FDF2F7] p-4 ring-1 ring-rose-200/70">
                <h4 className="text-sm font-bold text-[#172554] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  Common Symptoms &amp; Signs
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700 list-disc pl-4">
                  {selectedTopic.commonSymptoms.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#EFFAF5] p-4 ring-1 ring-emerald-200/70">
                <h4 className="text-sm font-bold text-[#172554] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Preventive Care
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700 list-disc pl-4">
                  {selectedTopic.preventiveCare.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F5F0FE] p-4 ring-1 ring-violet-200/70">
                <h4 className="text-sm font-bold text-[#172554] flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-violet-700" />
                  When to Seek Medical Care
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700 list-disc pl-4">
                  {selectedTopic.whenToSeekCare.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* FAQs */}
            <div className="mt-6">
              <h3 className="text-sm font-bold text-[#073B45] flex items-center gap-2">
                <HelpCircle className="h-4 w-4" />
                Frequently Asked Questions
              </h3>
              <div className="mt-3 space-y-2.5">
                {selectedTopic.faqs.map((faq, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
                    <div className="text-xs font-bold text-[#172554]">{faq.q}</div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Official References */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Trusted Healthcare References
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedTopic.references.map((ref, idx) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-[#073B45] hover:bg-[#DDF3EA]"
                  >
                    <span>
                      {ref.title} ({ref.organization})
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                Women&apos;s Health Awareness Library
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Explore 10 verified women&apos;s health categories grounded in MoHFW, NHM, ICMR, and WHO references.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics (e.g., PCOS, Anaemia, Cervical)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:border-[#073B45] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-card">
          No health topics matched &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => (
            <Link
              key={topic.slug}
              to={`/topics/${topic.slug}`}
              className="group rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 hover:ring-[#073B45] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              <div>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    badgeTheme[topic.theme]
                  }`}
                >
                  {topic.category}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#172554] group-hover:text-[#073B45]">
                  {topic.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {topic.subtitle}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#073B45]">
                <span>Read Awareness Guide</span>
                <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
};
