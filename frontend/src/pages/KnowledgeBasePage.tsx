import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileUp,
  RefreshCw,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { apiService } from '../services/api';
import { KnowledgeDocument } from '../types';

const PIPELINE_STEPS = [
  'Document Upload',
  'Text Extraction',
  'Cleaning',
  'Chunking',
  'Embeddings',
  'ChromaDB Indexing',
  'Retrieval Testing',
  'Approval',
];

export const KnowledgeBasePage: React.FC = () => {
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [filename, setFilename] = useState('');
  const [category, setCategory] = useState('Maternal Health');
  const [fileType, setFileType] = useState<'PDF' | 'CSV' | 'XLSX'>('PDF');
  const [source, setSource] = useState('');
  const [pubDate, setPubDate] = useState('2026-01-15');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiService.getDocuments().then(({ data }) => {
      setDocs(data);
      setLoading(false);
    });
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !source.trim()) return;
    setUploading(true);
    try {
      const created = await apiService.uploadDocument({
        title: title.trim(),
        filename: filename.trim() || `${title.trim().replace(/\s+/g, '_')}.${fileType.toLowerCase()}`,
        category,
        fileType,
        source: source.trim(),
        publicationDate: pubDate,
        lastVerifiedDate: '2026-12-14',
        uploadedBy: 'Admin User',
      });
      setDocs((prev) => [created, ...prev]);
      setTitle('');
      setFilename('');
      setSource('');
    } finally {
      setUploading(false);
    }
  };

  const handleApprove = async (id: string) => {
    const updated = await apiService.approveDocument(id);
    setDocs([...updated]);
  };

  const handleReindex = async (id: string) => {
    const updated = await apiService.reindexDocument(id);
    setDocs([...updated]);
  };

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                RAG Knowledge Base Management (Administrator)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Ingest PDF, CSV, and Excel healthcare documents into ChromaDB. Only <strong>Approved</strong> documents are served by the public AI Assistant.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3EA] px-3 py-1 text-xs font-semibold text-[#073B45]">
            <ShieldCheck className="h-4 w-4" />
            ChromaDB Multilingual Index (EN + TA)
          </span>
        </div>

        {/* 8-step workflow bar */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
          {PIPELINE_STEPS.map((step, i) => (
            <React.Fragment key={step}>
              <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#073B45] shadow-xs">
                {i + 1}. {step}
              </span>
              {i < PIPELINE_STEPS.length - 1 && <span className="text-slate-400 text-xs">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 space-y-4"
      >
        <h3 className="text-sm font-bold text-[#172554] flex items-center gap-2">
          <FileUp className="h-4 w-4 text-[#073B45]" />
          Ingest New Healthcare Resource (PDF / CSV / Excel)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document Title (e.g., TN PCOS Clinical Guide)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Official Source (e.g., MoHFW / WHO / TN Health)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
          >
            <option>Maternal Health</option>
            <option>Anaemia &amp; Nutrition</option>
            <option>Preventive Screening</option>
            <option>Government Schemes</option>
            <option>Epidemiological Data</option>
            <option>District Health Statistics</option>
          </select>

          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value as 'PDF' | 'CSV' | 'XLSX')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
          >
            <option value="PDF">PDF Document (.pdf)</option>
            <option value="CSV">CSV Dataset (.csv)</option>
            <option value="XLSX">Excel Workbook (.xlsx)</option>
          </select>

          <input
            type="file"
            accept=".pdf,.csv,.xlsx,.xls"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFilename(f.name);
                if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''));
              }
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
          />

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={pubDate}
              onChange={(e) => setPubDate(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={uploading}
              className="rounded-xl bg-[#073B45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C5260] disabled:opacity-50"
            >
              {uploading ? 'Indexing...' : 'Upload & Process'}
            </button>
          </div>
        </div>
      </form>

      {/* Documents Table */}
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <h3 className="text-base font-bold text-[#172554] mb-3">
          Indexed Knowledge Documents ({docs.length})
        </h3>
        {loading ? (
          <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-2.5 pr-3">Document &amp; File</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Source &amp; Pub Date</th>
                  <th className="py-2.5 px-3">Chunks</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-[#172554]">{doc.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {doc.filename} ({doc.fileType}) • Verified {doc.lastVerifiedDate}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{doc.category}</td>
                    <td className="py-3 px-3 text-slate-600">
                      <div>{doc.source}</div>
                      <div className="text-[10.5px] text-slate-400">Published: {doc.publicationDate}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#073B45]">{doc.chunkCount}</td>
                    <td className="py-3 px-3">
                      {doc.status === 'Approved' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3EA] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          Approved (Live in RAG)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Clock className="h-3 w-3" />
                          {doc.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                      {doc.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(doc.id)}
                          className="rounded-lg bg-[#073B45] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0C5260]"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReindex(doc.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#073B45] hover:bg-slate-200"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Re-index
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};
