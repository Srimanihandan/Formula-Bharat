import React, { useState } from "react";
import { 
  Activity, 
  Clock, 
  MapPin, 
  Compass, 
  Video, 
  AlertCircle, 
  Check, 
  Layers, 
  RefreshCw,
  Gauge,
  Camera
} from "lucide-react";
import { TelemetryState } from "../types";

interface LiveTelemetryViewProps {
  telemetry: TelemetryState;
}

export default function LiveTelemetryView({ telemetry }: LiveTelemetryViewProps) {
  const [activeCamera, setActiveCamera] = useState<"driver" | "pit">("driver");

  // Calculate G-Force Bubble positioning based on telemetry
  // G Force X (lateral) and Y (longitudinal) normally ranges between -2.0 and +2.0
  // We'll scale it to fit within our 100x100 coordinate grid (center at 50,50)
  const gX = telemetry.gForceX || 0.12;
  const gY = telemetry.gForceY || -0.42;

  // Center is 50, scale is multiplier of 15
  const bubbleX = Math.max(10, Math.min(90, 50 + gX * 18));
  const bubbleY = Math.max(10, Math.min(90, 50 - gY * 18)); // Y is inverted in screen space

  return (
    <div className="space-y-6 text-left" id="live-telemetry-view">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600 animate-pulse" /> Unified Ingestion Telemetry Stream
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Millisecond-grade live CAN-bus telemetry broadcast feed. High-density metrics logging from Kari Motor Speedway.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-black text-emerald-600 uppercase tracking-wider">CAN CONNECTED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Section: Live Dial Metrics & Track splits info */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-sm text-center">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">SPEED</span>
              <span className="text-2xl font-black font-mono text-slate-800 block mt-1">{telemetry.speed}</span>
              <span className="text-[10px] text-indigo-600 font-bold">km/h</span>
            </div>

            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-sm text-center">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">RPM</span>
              <span className="text-2xl font-black font-mono text-slate-800 block mt-1">{telemetry.rpm}</span>
              <span className="text-[10px] text-indigo-600 font-bold">Engine Rot</span>
            </div>

            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-sm text-center">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">THROTTLE</span>
              <span className="text-2xl font-black font-mono text-slate-800 block mt-1">{telemetry.throttle}%</span>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                <div className="h-full bg-indigo-600" style={{ width: `${telemetry.throttle}%` }} />
              </div>
            </div>

            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-sm text-center">
              <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">BRAKE PRESS</span>
              <span className="text-2xl font-black font-mono text-slate-800 block mt-1">{telemetry.brakePressure}</span>
              <span className="text-[10px] text-rose-600 font-bold">bar</span>
            </div>
          </div>

          {/* Interactive G-Force Bubble & Pitch coordinate charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
                Real-Time G-Force Lateral Bubble Chart
              </h3>

              <div className="flex items-center justify-center p-2">
                <div className="relative w-44 h-44 bg-slate-900 border border-slate-800 rounded-full overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Grid Lines */}
                  <div className="absolute w-full h-px bg-slate-800" />
                  <div className="absolute h-full w-px bg-slate-800" />
                  
                  {/* Concentric rings representing 1G, 2G bounds */}
                  <div className="absolute w-28 h-28 border border-slate-800 rounded-full" />
                  <div className="absolute w-14 h-14 border border-slate-850 rounded-full" />

                  {/* Axis indicators */}
                  <span className="absolute top-2 text-[8px] font-bold text-slate-600 font-mono">LAT Y+</span>
                  <span className="absolute bottom-2 text-[8px] font-bold text-slate-600 font-mono">LAT Y-</span>
                  <span className="absolute left-2 text-[8px] font-bold text-slate-600 font-mono">LONG X-</span>
                  <span className="absolute right-2 text-[8px] font-bold text-slate-600 font-mono">LONG X+</span>

                  {/* Active G-Force Bubble dot */}
                  <span 
                    className="absolute w-4 h-4 rounded-full bg-rose-500 shadow-lg shadow-rose-300 border-2 border-white transition-all duration-150"
                    style={{ left: `${bubbleX}%`, top: `${bubbleY}%` }}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-500 font-semibold px-4 pt-1">
                <span>LAT Gs: <strong className="text-slate-800 font-mono">{gX.toFixed(2)}G</strong></span>
                <span>LONG Gs: <strong className="text-slate-800 font-mono">{gY.toFixed(2)}G</strong></span>
              </div>
            </div>

            {/* Simulated Live Broadcast video feedback */}
            <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 shadow-xl flex flex-col justify-between text-white relative overflow-hidden min-h-[220px]">
              <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">FEED &bull; {activeCamera === "driver" ? "Driver Cam" : "Pitwall Cam"}</span>
              </div>

              <div className="absolute top-4 right-4 z-10 flex gap-1 bg-black/40 p-1 rounded-lg">
                <button 
                  onClick={() => setActiveCamera("driver")}
                  className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase transition-all ${activeCamera === "driver" ? "bg-white text-slate-950" : "text-slate-400 hover:text-white"}`}
                >
                  Driver
                </button>
                <button 
                  onClick={() => setActiveCamera("pit")}
                  className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase transition-all ${activeCamera === "pit" ? "bg-white text-slate-950" : "text-slate-400 hover:text-white"}`}
                >
                  Pitwall
                </button>
              </div>

              {/* Mock camera visual overlay rendering */}
              <div className="flex-1 flex flex-col items-center justify-center p-6 mt-4">
                <Camera className="w-8 h-8 text-slate-600 animate-pulse" />
                
                {activeCamera === "driver" ? (
                  <div className="text-center mt-3 space-y-1">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase font-mono">STEERING WHEEL PROFILE LIVE</p>
                    <p className="text-[9px] text-indigo-300 font-bold font-mono">GRID RECTIFIER DETECTED</p>
                  </div>
                ) : (
                  <div className="text-center mt-3 space-y-1">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase font-mono">PITWALL SPECTROMETER SCAN</p>
                    <p className="text-[9px] text-indigo-300 font-bold font-mono">BAMOCAR LOGIC SYNC OK</p>
                  </div>
                )}
              </div>

              <div className="border-t border-white/5 pt-2 flex items-center justify-between text-[9px] font-mono text-slate-500">
                <span>RESOLUTION: 1080P/60FPS H264</span>
                <span>LATENCY: 42ms</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Lap split timers & session summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-600" /> Sector Split Lap Timers
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center">
                <span className="font-semibold text-slate-500">Current Lap</span>
                <span className="font-mono font-extrabold text-slate-800 text-sm">Lap {telemetry.lap}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center">
                <span className="font-semibold text-slate-500">Best Lap Time</span>
                <span className="font-mono font-extrabold text-indigo-700 text-sm">{telemetry.bestLapTime || "1:08.12"}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex justify-between items-center">
                <span className="font-semibold text-slate-500">Last Lap Time</span>
                <span className="font-mono font-extrabold text-slate-800 text-sm">{telemetry.lastLapTime || "1:09.34"}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Environmental Weather Overlay
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-50 py-1 font-semibold text-slate-500">
                <span>Location</span>
                <span className="text-slate-800">Kari Motor Speedway, India</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-1 font-semibold text-slate-500">
                <span>Atmosphere Temperature</span>
                <span className="text-slate-800">28°C</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-1 font-semibold text-slate-500">
                <span>Track Surface Temperature</span>
                <span className="text-slate-800">34.2°C</span>
              </div>
              <div className="flex justify-between py-1 font-semibold text-slate-500">
                <span>Wind Velocity</span>
                <span className="text-slate-800">12 km/h East</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
