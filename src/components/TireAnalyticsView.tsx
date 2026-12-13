import React from "react";
import { 
  Disc, 
  Activity, 
  Gauge, 
  Thermometer, 
  Sparkles, 
  AlertTriangle,
  Info
} from "lucide-react";
import { TelemetryState } from "../types";

interface TireAnalyticsViewProps {
  telemetry: TelemetryState;
}

export default function TireAnalyticsView({ telemetry }: TireAnalyticsViewProps) {
  // Pull values from telemetry with fallback
  const flTemp = telemetry.tireFLTemp || 78;
  const frTemp = telemetry.tireFRTemp || 79;
  const rlTemp = telemetry.tireRLTemp || 74;
  const rrTemp = telemetry.tireRRTemp || 75;

  const flPres = telemetry.tireFLPressure || 1.15;
  const frPres = telemetry.tireFRPressure || 1.16;
  const rlPres = telemetry.tireRLPressure || 1.12;
  const rrPres = telemetry.tireRRPressure || 1.13;

  const flWear = 88; // % remaining
  const frWear = 87;
  const rlWear = 91;
  const rrWear = 90;

  // Temperature color helper
  const getTempColor = (t: number) => {
    if (t < 60) return "text-blue-500 bg-blue-50 border-blue-100";
    if (t > 85) return "text-rose-600 bg-rose-50 border-rose-100";
    return "text-emerald-600 bg-emerald-50 border-emerald-100";
  };

  return (
    <div className="space-y-6 text-left" id="tire-analytics-view-container">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Disc className="w-5 h-5 text-indigo-600 animate-spin" /> Tire Contact Patch & Thermal Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time contact patch friction indexes, multi-axis slip angles, pressure sensors, and rubber degradation indices.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-1.5 text-xs text-indigo-700 font-bold">
          <Info className="w-3.5 h-3.5" />
          <span>Compound: Soft Slick (S9B)</span>
        </div>
      </div>

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Section: Visual Car tire layout */}
        <div className="lg:col-span-7 bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-6">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
            Interactive Contact Patch Coordinates
          </h3>

          <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
            {/* Front Left Tire */}
            <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-3 shadow-inner">
              <span className="text-[9.5px] font-black text-indigo-700 uppercase block">Front Left (FL)</span>
              
              <div className="space-y-1.5 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Temperature</span>
                  <span className={`px-2 py-0.2 rounded border font-mono text-[11px] font-bold ${getTempColor(flTemp)}`}>
                    {flTemp}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pressure</span>
                  <span className="text-slate-800 font-bold font-mono">{flPres} bar</span>
                </div>
                <div className="flex justify-between">
                  <span>Wear level</span>
                  <span className="text-indigo-600 font-bold font-mono">{flWear}% rem</span>
                </div>
              </div>
            </div>

            {/* Front Right Tire */}
            <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-3 shadow-inner">
              <span className="text-[9.5px] font-black text-indigo-700 uppercase block">Front Right (FR)</span>
              
              <div className="space-y-1.5 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Temperature</span>
                  <span className={`px-2 py-0.2 rounded border font-mono text-[11px] font-bold ${getTempColor(frTemp)}`}>
                    {frTemp}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pressure</span>
                  <span className="text-slate-800 font-bold font-mono">{frPres} bar</span>
                </div>
                <div className="flex justify-between">
                  <span>Wear level</span>
                  <span className="text-indigo-600 font-bold font-mono">{frWear}% rem</span>
                </div>
              </div>
            </div>

            {/* Rear Left Tire */}
            <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-3 shadow-inner">
              <span className="text-[9.5px] font-black text-indigo-700 uppercase block">Rear Left (RL)</span>
              
              <div className="space-y-1.5 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Temperature</span>
                  <span className={`px-2 py-0.2 rounded border font-mono text-[11px] font-bold ${getTempColor(rlTemp)}`}>
                    {rlTemp}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pressure</span>
                  <span className="text-slate-800 font-bold font-mono">{rlPres} bar</span>
                </div>
                <div className="flex justify-between">
                  <span>Wear level</span>
                  <span className="text-indigo-600 font-bold font-mono">{rlWear}% rem</span>
                </div>
              </div>
            </div>

            {/* Rear Right Tire */}
            <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-3 shadow-inner">
              <span className="text-[9.5px] font-black text-indigo-700 uppercase block">Rear Right (RR)</span>
              
              <div className="space-y-1.5 text-xs font-semibold text-slate-500">
                <div className="flex justify-between">
                  <span>Temperature</span>
                  <span className={`px-2 py-0.2 rounded border font-mono text-[11px] font-bold ${getTempColor(rrTemp)}`}>
                    {rrTemp}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pressure</span>
                  <span className="text-slate-800 font-bold font-mono">{rrPres} bar</span>
                </div>
                <div className="flex justify-between">
                  <span>Wear level</span>
                  <span className="text-indigo-600 font-bold font-mono">{rrWear}% rem</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Multi-axis slip angles & Compound characteristics */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex justify-between items-center">
              <span>Slip Angle & Grip Indexes</span>
              <Gauge className="w-4 h-4 text-indigo-600" />
            </h3>

            <div className="space-y-3.5 text-xs font-semibold text-slate-500">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <span className="text-[9.5px] font-black uppercase text-indigo-600 block">Total grip index</span>
                <p className="text-slate-800 font-extrabold mt-1">94.2% available traction</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <span className="text-[9.5px] font-black uppercase text-indigo-600 block">Slip angle (Front steer)</span>
                <p className="text-slate-800 font-extrabold mt-1">1.25° optimal slip</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <span className="text-[9.5px] font-black uppercase text-indigo-600 block">Camber Alignment</span>
                <p className="text-slate-800 font-extrabold mt-1">-1.5° static front alignment</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-yellow-200 rounded-xl p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="space-y-1 text-xs text-amber-950 leading-relaxed">
              <h4 className="font-black uppercase tracking-wider">Dynamic Traction Alert</h4>
              <p>
                Tire core temperatures are optimal at <strong className="font-bold text-slate-850">75°C - 85°C</strong>. Soft slicks suffer rubber degradation above 90°C.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
