import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Download, Eye, FileText, X } from 'lucide-react';
import { ReportItem } from '../types';
import { downloadAsCsv } from '../services/api';

interface Props {
  reports: ReportItem[];
  compact?: boolean;
}

export const ReportsTable: React.FC<Props> = ({ reports, compact = false }) => {
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const visibleReports = reports.filter((r) => r.connected);

  const handleDownload = (report: ReportItem) => {
    downloadAsCsv(`${report.id}_metadata.csv`, [
      {
        Report_Name: report.name,
        Coverage: report.coverage,
        Data_Source: report.dataSource,
        Publication_Year: report.publicationYear,
        Last_Updated: report.lastUpdated,
        Verification_Status: report.verificationStatus,
        Limitations: report.limitations,
      },
    ]);
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#073B45]" />
          <h2 className="text-base sm:text-lg font-bold text-[#172554]">
            Latest Reports &amp; Research
          </h2>
        </div>
        {compact && (
          <Link
            to="/reports"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#073B45] hover:underline"
          >
            View All Reports
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {visibleReports.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
          No verified reports connected yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Report Name</th>
                <th className="py-2.5 px-3">Coverage</th>
                <th className="py-2.5 px-3">Data Source</th>
                {!compact && <th className="py-2.5 px-3">Year</th>}
                {!compact && <th className="py-2.5 px-3">Last Updated</th>}
                <th className="py-2.5 px-3">Verification</th>
                <th className="py-2.5 pl-3 text-right">View / Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-3 font-semibold text-[#172554]">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-[#073B45]" />
                      <span>{rep.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-600">{rep.coverage}</td>
                  <td className="py-3 px-3 text-slate-600">{rep.dataSource}</td>
                  {!compact && <td className="py-3 px-3 text-slate-600">{rep.publicationYear}</td>}
                  {!compact && <td className="py-3 px-3 text-slate-600">{rep.lastUpdated}</td>}
                  <td className="py-3 px-3">
                    {rep.verificationStatus === 'Verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3EA] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />
                        {rep.verificationStatus}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedReport(rep)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E9DDFC]/70 px-2.5 py-1 text-[11px] font-semibold text-[#073B45] hover:bg-[#E9DDFC] transition-colors"
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(rep)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#073B45] hover:bg-[#DDF3EA] transition-colors"
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Report Metadata Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#DDF3EA] px-2.5 py-0.5 text-[11px] font-bold text-[#073B45]">
                  {selectedReport.verificationStatus}
                </span>
                <h3 className="mt-2 text-base font-extrabold text-[#172554]">
                  {selectedReport.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-500">Coverage</div>
                <div className="font-bold text-[#172554] mt-0.5">{selectedReport.coverage}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-500">Data Source</div>
                <div className="font-bold text-[#172554] mt-0.5">{selectedReport.dataSource}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-500">Publication Year</div>
                <div className="font-bold text-[#172554] mt-0.5">{selectedReport.publicationYear}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-slate-500">Last Verified</div>
                <div className="font-bold text-[#172554] mt-0.5">{selectedReport.lastUpdated}</div>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-950 ring-1 ring-amber-200/70">
              <strong>Methodological Scope &amp; Limitations: </strong>
              {selectedReport.limitations}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedReport)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C5260]"
              >
                <Download className="h-3.5 w-3.5" />
                Download Metadata CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
