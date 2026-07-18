import React, { useState } from "react";
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Sparkles, 
  CheckCircle, 
  Briefcase, 
  Printer, 
  Layers, 
  History, 
  Compass, 
  HelpCircle,
  FileCheck
} from "lucide-react";

export default function ReportsView() {
  const [reportType, setReportType] = useState<string>("telemetry");
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const docs = [
    { code: "FB2027-SES-01", name: "Structural Equivalency Spreadsheet", type: "Excel", size: "4.2 MB", date: "June 14, 2026", status: "Approved" },
    { code: "FB2027-CR-04", name: "Vehicle Cost & Manufacturing Report", type: "PDF", size: "12.8 MB", date: "July 02, 2026", status: "Under Review" },
    { code: "FB2027-IAD-03", name: "Impact Attenuator Design Calculations", type: "PDF", size: "2.4 MB", date: "May 20, 2026", status: "Approved" },
    { code: "FB2027-BPP-12", name: "Business Presentation Pitch Deck", type: "PowerPoint", size: "18.4 MB", date: "July 12, 2026", status: "Draft" }
  ];

  const handleDownload = (docName: string) => {
    setDownloadSuccess(`Successfully initiated export file stream for ${docName}!`);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  return (
    <div className="space-y-6 text-left" id="reports-view-container">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600 animate-bounce" /> Report Generator & Document Deck
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Generate competition-grade compliance spreadsheets (SES), Cost Reports (CR), live telemetry exports, and dynamic PDF certificates.
          </p>
        </div>
      </div>

      {downloadSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-inner">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left main column: Dynamic spreadsheet export tools */}
        <div className="lg:col-span-8 bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500 animate-spin-slow" /> Custom Telemetry Report Exporter
            </h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase">FB2027 FORMAT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider block">Telemetry Data Type</label>
              <select 
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 font-semibold transition-all shadow-inner"
              >
                <option value="telemetry">Live CAN Bus Raw Stream (CSV)</option>
                <option value="driver">Driver Vitals & wearable Logs (PDF)</option>
                <option value="inspection">Virtual Scrutineering Checklist (Excel)</option>
                <option value="predictive">Predictive Component Lifespan Log (CSV)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider block">Format Standard</label>
              <select className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 font-semibold transition-all shadow-inner">
                <option>Standard FSG-Rules Excel Blueprint</option>
                <option>Formula Bharat Custom PDF layout</option>
                <option>Plain Raw ASCII Comma Separated (CSV)</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs space-y-1.5">
            <h4 className="font-extrabold text-slate-700 uppercase tracking-wider text-[10px]">Estimated Report Size: 2.1 MB</h4>
            <p className="text-slate-500 font-semibold leading-relaxed">
              Contains high-frequency speed indices, engine RPM, G-Force logs, and wheel-speed accelerometer readings covering active laps from our Kari Motor Speedway testing loops.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              onClick={() => handleDownload(`${reportType.toUpperCase()}_REPORT`)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Download Session Report
            </button>
          </div>
        </div>

        {/* Right sidebar: Official document checklists */}
        <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <FileCheck className="w-4 h-4 text-emerald-600" /> Uploaded Official Reports
          </h3>

          <div className="space-y-4 text-xs font-semibold text-slate-600">
            {docs.map((doc) => (
              <div key={doc.code} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2 hover:bg-slate-100/50 transition-all cursor-pointer" onClick={() => handleDownload(doc.name)}>
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[9.5px] font-black font-mono text-indigo-700 block">{doc.code}</span>
                    <h4 className="font-extrabold text-slate-800 leading-tight text-[11.5px]">{doc.name}</h4>
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                    doc.status === "Approved" 
                      ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                      : doc.status === "Draft"
                      ? "bg-slate-100 border-slate-200 text-slate-500"
                      : "bg-amber-50 border-yellow-100 text-amber-700"
                  }`}>
                    {doc.status}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1.5 border-t border-slate-200/40">
                  <span>{doc.type} &bull; {doc.size}</span>
                  <span className="flex items-center gap-1 text-indigo-600 hover:underline">
                    <Download className="w-3 h-3" /> Fetch
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
