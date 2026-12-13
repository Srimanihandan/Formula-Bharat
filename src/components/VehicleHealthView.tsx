import React, { useState } from "react";
import { 
  Cpu, 
  Settings, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  Wrench, 
  Check, 
  Sparkles,
  Info,
  Calendar,
  Layers,
  Thermometer
} from "lucide-react";
import { TelemetryState } from "../types";

interface VehicleHealthViewProps {
  telemetry: TelemetryState;
}

export default function VehicleHealthView({ telemetry }: VehicleHealthViewProps) {
  const [selectedSubsystem, setSelectedSubsystem] = useState<string>("all");

  const subsystems = [
    { name: "Powertrain System", status: "green", health: 98, temp: "62°C", faultCode: "None", note: "Emrax rotor temperature operating within standard envelope." },
    { name: "Tractive Battery Pack", status: "green", health: 96, temp: "34°C", faultCode: "None", note: "96S cell balance checks matched. BMS tracking stable voltage profile." },
    { name: "Brake System BSPD", status: "green", health: 100, temp: "115°C", faultCode: "None", note: "Plausibility circuit triggered at correct 30 bar hydraulic thresholds." },
    { name: "Low Voltage Electronics", status: "green", health: 95, temp: "28°C", faultCode: "None", note: "CAN network traffic processing optimally, 0% drop packets." },
    { name: "Steering & ASMS blue", status: "orange", health: 84, temp: "N/A", faultCode: "ST-82", note: "ASMS blue circular ring mounting checked. Minor steering feedback friction." },
  ];

  // Predictive maintenance component list
  const predictiveItems = [
    { part: "Brake Pads Friction Layer", life: "62% remaining", style: "bg-indigo-500", hours: "18.4 hrs useful", risk: "low" },
    { part: "LiFePO4 Core Cell Balance", life: "91% capacity state", style: "bg-emerald-500", hours: "142.0 hrs useful", risk: "low" },
    { part: "Drive Chain Tensile Tension", life: "42% alignment life", style: "bg-amber-500", hours: "4.2 hrs remaining", risk: "medium" },
    { part: "TTX25 Suspension Seals", life: "88% compression capacity", style: "bg-indigo-500", hours: "48.0 hrs useful", risk: "low" },
    { part: "Tire Contact Wear Index", life: "54% tread depth", style: "bg-indigo-500", hours: "6.5 hrs remaining", risk: "low" }
  ];

  const filteredSubsystems = selectedSubsystem === "all" 
    ? subsystems 
    : subsystems.filter(s => s.name.toLowerCase().includes(selectedSubsystem.toLowerCase()));

  return (
    <div className="space-y-6 text-left" id="vehicle-health-view">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600 animate-spin-slow" /> Predictive Maintenance & Diagnostics
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time telemetry-backed structural integrity diagnostics, sensor threshold maps, and predictive failure alerts.
          </p>
        </div>

        {/* Subsystem filter dropdown */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <Info className="w-4 h-4 text-slate-400" />
          <select 
            value={selectedSubsystem}
            onChange={(e) => setSelectedSubsystem(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-700 outline-none"
          >
            <option value="all">All Subsystems</option>
            <option value="powertrain">Powertrain</option>
            <option value="battery">Battery Pack</option>
            <option value="brake">Brakes</option>
            <option value="electronics">Electronics</option>
          </select>
        </div>
      </div>

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Subsystems diagnostics status */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Subsystem Telemetry Logs & Health Diagnostics
            </h3>

            <div className="space-y-3.5">
              {filteredSubsystems.map((sub, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-slate-800 text-xs">{sub.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold">FAULT CODE: {sub.faultCode}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black text-slate-800">{sub.health}%</span>
                      <span className={`w-3.5 h-3.5 rounded-full ${sub.status === "green" ? "bg-emerald-500 animate-pulse" : "bg-amber-500 animate-pulse"}`} />
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                    {sub.note}
                  </p>

                  <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 pt-1 border-t border-slate-100">
                    <span className="flex items-center gap-1"><Thermometer className="w-3 h-3 text-slate-400" /> Temp: {sub.temp}</span>
                    <span>Status: Green Channel</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Predictive failure indices */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-indigo-600" /> Predictive Maintenance Models
            </h3>

            <div className="space-y-4 text-xs font-medium text-slate-600">
              {predictiveItems.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-extrabold text-slate-800">{item.part}</span>
                    <span className={`font-black font-mono ${item.risk === "medium" ? "text-amber-600" : "text-indigo-600"}`}>{item.life}</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${item.style}`} style={{ width: item.life.match(/\d+/) ? `${item.life.match(/\d+/)![0]}%` : "50%" }} />
                  </div>

                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {item.hours} &bull; Safety Rating: Nominal
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick diagnostics instruction tip */}
          <div className="bg-amber-50 border border-yellow-200 rounded-xl p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="space-y-1 text-xs text-amber-950">
              <h4 className="font-black uppercase tracking-wider">Tractive Safety Warning</h4>
              <p className="leading-relaxed">
                If the tractive system insulation resistance drops below <strong className="font-extrabold text-amber-950">500 ohms/Volt</strong>, the Bender IMD safety loop shuts down vehicle operations automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
