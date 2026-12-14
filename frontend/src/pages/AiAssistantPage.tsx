import React from 'react';
import { GitBranch, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Layout } from '../components/Layout';
import { AiAssistantCard } from '../components/AiAssistantCard';

const LANGGRAPH_NODES = [
  '1. Language Detection (EN / TA / Mixed)',
  '2. Intent Classification',
  '3. Safety & Emergency Check',
  '4. Query Transformation',
  '5. ChromaDB RAG Retrieval (Approved Docs)',
  '6. Grounded Answer Generation',
  '7. Citation Verification',
  '8. Safe Response Delivery',
];

export const AiAssistantPage: React.FC = () => {
  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <AiAssistantCard compact={false} />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2 text-sm font-bold text-[#172554]">
              <GitBranch className="h-4 w-4 text-[#073B45]" />
              LangGraph Safety &amp; RAG Pipeline
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Every question passes through an 8-node orchestrated safety and citation pipeline before display.
            </p>
            <div className="mt-3 space-y-1.5">
              {LANGGRAPH_NODES.map((node) => (
                <div
                  key={node}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-[#073B45] ring-1 ring-slate-200/60"
                >
                  {node}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FDF2F7] p-5 ring-1 ring-rose-200/80">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              Clinical Safety Principles
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-rose-950/90 list-disc pl-4">
              <li>Retrieves only from administrator-approved knowledge documents.</li>
              <li>Never diagnoses diseases or prescribes medications/dosages.</li>
              <li>Automatically escalates urgent red-flag symptoms to 108 / 102 / Tele-MANAS (14416).</li>
              <li>Clearly states when approved evidence is insufficient.</li>
            </ul>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              LangSmith tracing &amp; MCP tool gating supported in FastAPI backend.
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
