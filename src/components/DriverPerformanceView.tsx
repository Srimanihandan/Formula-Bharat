import React, { useState } from "react";
import { 
  TrendingUp, 
  Clock, 
  Activity, 
  Heart, 
  Award, 
  AlertTriangle, 
  User, 
  Sparkles,
  Zap,
  Gauge,
  HelpCircle,
  BarChart2
} from "lucide-react";
import { TelemetryState } from "../types";

interface DriverPerformanceViewProps {
  telemetry: TelemetryState;
}

export default function DriverPerformanceView({ telemetry }: DriverPerformanceViewProps) {
  const [selectedDriver, setSelectedDriver] = useState("Kiran P.");

  const drivers = [
    { name: "Kiran P.", score: 94.2, bestLap: "1:08.12", consistency: "98.1%", reaction: "0.18s", apexAccuracy: "96.4%" },
    { name: "Siddharth N.", score: 89.5, bestLap: "1:09.45", consistency: "95.4%", reaction: "0.22s", apexAccuracy: "91.2%" },
    { name: "Meera J.", score: 87.8, bestLap: "1:10.11", consistency: "94.2%", reaction: "0.24s", apexAccuracy: "93.0%" }
  ];

  const currentDriverStats = drivers.find(d => d.name === selectedDriver) || drivers[0];

  const errors = [
    { lap: 4, issue: "Over-braking Turn 3 (-0.24s potential lost)", severity: "low" },
    { lap: 7, issue: "Missed apex Turn 12 due to late steering release", severity: "medium" },
    { lap: 9, issue: "Early throttle lift-off Sector 2 sweepers", severity: "low" }
  ];

  return (
    <div className="space-y-6 text-left" id="driver-performance-view">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600 animate-bounce" /> Driver Performance & Wearables Dashboard
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Coaching-grade analytics, steering inputs, corner consistency, apex accuracies, and driver vital stats integration.
          </p>
        </div>

        {/* Dropdown to switch active driver */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <User className="w-4 h-4 text-slate-400" />
          <select 
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-700 outline-none"
          >
            {drivers.map((drv) => (
              <option key={drv.name} value={drv.name}>{drv.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left main column: Coaching Scores, Apex accuracy, sector splits */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                Driver Focus Performance Score
              </h3>
              <Sparkles className="w-4 h-4 text-indigo-500" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Drive Score</span>
                <span className="text-xl font-black text-indigo-700 font-mono block leading-none">{currentDriverStats.score}</span>
                <span className="text-[9.5px] text-slate-400 font-semibold uppercase">Overall Index</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Consistency</span>
                <span className="text-xl font-black text-slate-800 font-mono block leading-none">{currentDriverStats.consistency}</span>
                <span className="text-[9.5px] text-emerald-600 font-bold uppercase">Optimal Range</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Reaction Time</span>
                <span className="text-xl font-black text-slate-800 font-mono block leading-none">{currentDriverStats.reaction}</span>
                <span className="text-[9.5px] text-slate-400 font-semibold uppercase">Telemetry trigger</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Apex Accuracy</span>
                <span className="text-xl font-black text-slate-800 font-mono block leading-none">{currentDriverStats.apexAccuracy}</span>
                <span className="text-[9.5px] text-emerald-600 font-bold uppercase">Corner Sweep index</span>
              </div>
            </div>
          </div>

          {/* Sectors Splits comparisons */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Sector Splits Analysis vs. Benchmark
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-600 block">Sector 1 (Straight run acceleration)</span>
                  <p className="font-extrabold text-slate-800 font-mono mt-1">21.42s <span className="text-emerald-600 text-[10px] font-bold ml-1">(-0.12s delta)</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Benchmark</span>
                  <span className="font-mono font-bold text-slate-600">21.54s</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-600 block">Sector 2 (Complex Hairpin Sweeper)</span>
                  <p className="font-extrabold text-slate-800 font-mono mt-1">28.18s <span className="text-rose-600 text-[10px] font-bold ml-1">(+0.35s delta)</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Benchmark</span>
                  <span className="font-mono font-bold text-slate-600">27.83s</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-600 block">Sector 3 (Short finish lane)</span>
                  <p className="font-extrabold text-slate-800 font-mono mt-1">18.52s <span className="text-emerald-600 text-[10px] font-bold ml-1">(-0.05s delta)</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Benchmark</span>
                  <span className="font-mono font-bold text-slate-600">18.57s</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column sidebar: Wearables integration + Mistakes Logs */}
        <div className="lg:col-span-4 space-y-6">
          {/* Real-time Driver wearable vitals */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-950 text-white rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider border-b border-white/10 pb-2 flex justify-between items-center text-indigo-200">
              <span>Driver Bio-telemetry</span>
              <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1">
                <span className="text-[9.5px] text-indigo-300 font-bold block uppercase leading-none">Heart Rate</span>
                <span className="text-lg font-black font-mono block text-white mt-1">{telemetry.heartRate || 142} <span className="text-[10px] text-rose-300">BPM</span></span>
              </div>

              <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1">
                <span className="text-[9.5px] text-indigo-300 font-bold block uppercase leading-none">SPO2 Vitals</span>
                <span className="text-lg font-black font-mono block text-white mt-1">{telemetry.spo2 || 98}%</span>
              </div>

              <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1">
                <span className="text-[9.5px] text-indigo-300 font-bold block uppercase leading-none">Core Temp</span>
                <span className="text-lg font-black font-mono block text-white mt-1">37.4°C</span>
              </div>

              <div className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1">
                <span className="text-[9.5px] text-indigo-300 font-bold block uppercase leading-none">Stress Index</span>
                <span className="text-lg font-black block text-white mt-1">{telemetry.stressLevel || "Medium"}</span>
              </div>
            </div>

            {/* Simulated moving ECG strip display */}
            <div className="h-10 bg-black/40 border border-white/5 rounded-xl overflow-hidden relative flex items-center">
              <svg viewBox="0 0 100 30" className="w-full h-full text-rose-500 stroke-2" fill="none" stroke="currentColor">
                <path d="M 0 15 L 10 15 L 15 5 L 18 25 L 22 15 L 45 15 L 50 15 L 55 5 L 58 25 L 62 15 L 85 15 L 90 15 L 95 5 L 98 25" strokeDasharray="100" strokeDashoffset="0" className="animate-[dash_4s_linear_infinite]" />
              </svg>
            </div>
          </div>

          {/* Errors / Coaching anomalies log */}
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Coaching Anomalies Log
            </h3>

            <div className="space-y-3 text-xs">
              {errors.map((err, idx) => (
                <div key={idx} className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg space-y-1 font-medium">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-amber-700">LAP {err.lap}</span>
                    <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 px-1 py-0.2 rounded uppercase">Warning</span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-bold">
                    {err.issue}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
