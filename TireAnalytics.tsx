import { TelemetryState } from "../types";
import { Disc } from "lucide-react";

interface TireAnalyticsProps {
  telemetry: TelemetryState;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function TireAnalytics({ telemetry, isSimulating = true, isResetting = false }: TireAnalyticsProps) {
  // Map temperatures to color ranges
  const getTempColorClass = (temp: number) => {
    if (temp > 95) return "text-rose-600 stroke-rose-600 dark:text-rose-400 dark:stroke-rose-400";
    if (temp > 80) return "text-amber-600 stroke-amber-600 dark:text-amber-400 dark:stroke-amber-400";
    return "text-emerald-600 stroke-emerald-600 dark:text-emerald-400 dark:stroke-emerald-400";
  };

  const getTireBgClass = (temp: number) => {
    if (temp > 95) return "fill-rose-50 stroke-rose-400 dark:fill-rose-950/20 dark:stroke-rose-500";
    if (temp > 80) return "fill-amber-50 stroke-amber-400 dark:fill-amber-950/20 dark:stroke-amber-500";
    return "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/20 dark:stroke-emerald-500";
  };

  // Wear percentage calculation
  const wearPercent = telemetry.tireWear;
  let wearColor = "bg-emerald-500 dark:bg-emerald-600";
  if (wearPercent > 50) wearColor = "bg-rose-500 dark:bg-rose-600";
  else if (wearPercent > 35) wearColor = "bg-amber-500 dark:bg-amber-600";

  if (isResetting) {
    return (
      <div 
        id="tire-analytics-skeleton" 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full shadow-sm"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Disc className="w-4 h-4 text-blue-500 animate-spin" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-28 animate-pulse" />
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-16 animate-pulse" />
        </div>
        <div className="relative flex-1 min-h-[220px] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800 p-4 mt-3">
          <div className="grid grid-cols-2 gap-8 w-32 opacity-25 animate-pulse">
            <div className="h-14 w-8 border-2 border-slate-200 dark:border-slate-800 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-14 w-8 border-2 border-slate-200 dark:border-slate-800 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-14 w-8 border-2 border-slate-200 dark:border-slate-800 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-14 w-8 border-2 border-slate-200 dark:border-slate-800 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <span className="text-[10px] font-mono font-black tracking-widest text-blue-600 dark:text-blue-400 animate-pulse">WARMING TIRES</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      id="tire-analytics-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full relative overflow-hidden group hover:border-blue-300/30 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {!isSimulating && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse z-10" />
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Disc className={`w-4 h-4 text-blue-600 dark:text-blue-400 ${isSimulating ? "animate-spin-slow" : ""}`} />
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">TIRE ANALYTICS</h3>
        </div>
        {isSimulating ? (
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase font-mono tracking-widest">
            SENSORS: 4/4
          </span>
        ) : (
          <span className="text-[10px] text-amber-500 dark:text-amber-400 font-bold uppercase font-mono tracking-widest animate-pulse">
            SENSORS: HOLD
          </span>
        )}
      </div>

      {/* Grid: Left is car diagram, right is wear data */}
      <div className="grid grid-cols-5 gap-3 items-center mt-3 flex-1">
        
        {/* Top-down Car Graphic featuring tire states */}
        <div className="col-span-3 relative flex items-center justify-center bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-3 rounded-lg h-[240px]">
          
          {/* SVG representation */}
          <svg viewBox="0 0 160 220" className="h-full w-auto">
            {/* Chassis minimal center frame */}
            <path d="M70 40 L90 40 L95 80 L90 150 L95 180 L80 190 L65 180 L70 150 L65 80 Z" className="fill-slate-200 dark:fill-slate-800" opacity="1.0" />
            <line x1="80" y1="40" x2="80" y2="180" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
            
            {/* Suspensions */}
            <line x1="70" y1="65" x2="35" y2="65" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="90" y1="65" x2="125" y2="65" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="68" y1="165" x2="32" y2="165" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="92" y1="165" x2="128" y2="165" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />

            {/* Front Left Tire */}
            <rect 
              x="18" 
              y="40" 
              width="18" 
              height="45" 
              rx="3" 
              className={`transition-all duration-300 stroke-2 ${getTireBgClass(telemetry.tireFLTemp)}`}
            />
            {/* Front Right Tire */}
            <rect 
              x="124" 
              y="40" 
              width="18" 
              height="45" 
              rx="3" 
              className={`transition-all duration-300 stroke-2 ${getTireBgClass(telemetry.tireFRTemp)}`}
            />
            {/* Rear Left Tire */}
            <rect 
              x="14" 
              y="140" 
              width="20" 
              height="50" 
              rx="3" 
              className={`transition-all duration-300 stroke-2 ${getTireBgClass(telemetry.tireRLTemp)}`}
            />
            {/* Rear Right Tire */}
            <rect 
              x="126" 
              y="140" 
              width="20" 
              height="50" 
              rx="3" 
              className={`transition-all duration-300 stroke-2 ${getTireBgClass(telemetry.tireRRTemp)}`}
            />

            {/* Sensor Data overlays directly on the SVG map! */}
            {/* FL Data Label */}
            <g transform="translate(10, 24)">
              <rect x="-2" y="-12" width="46" height="23" rx="2" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x="2" y="-2" className="fill-slate-500 dark:fill-slate-400" fontSize="6.5" fontWeight="bold">FL</text>
              <text x="2" y="7" className={`text-[7.5px] font-black font-mono ${getTempColorClass(telemetry.tireFLTemp)}`}>{telemetry.tireFLTemp}°C</text>
              <text x="30" y="2" className="fill-slate-700 dark:fill-slate-300 font-bold font-mono text-[6.5px]" fontSize="6.5">{telemetry.tireFLPressure} PSI</text>
            </g>

            {/* FR Data Label */}
            <g transform="translate(104, 24)">
              <rect x="-2" y="-12" width="46" height="23" rx="2" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x="2" y="-2" className="fill-slate-500 dark:fill-slate-400" fontSize="6.5" fontWeight="bold">FR</text>
              <text x="2" y="7" className={`text-[7.5px] font-black font-mono ${getTempColorClass(telemetry.tireFRTemp)}`}>{telemetry.tireFRTemp}°C</text>
              <text x="30" y="2" className="fill-slate-700 dark:fill-slate-300 font-bold font-mono text-[6.5px]" fontSize="6.5">{telemetry.tireFRPressure} PSI</text>
            </g>

            {/* RL Data Label */}
            <g transform="translate(8, 204)">
              <rect x="-2" y="-12" width="46" height="23" rx="2" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x="2" y="-2" className="fill-slate-500 dark:fill-slate-400" fontSize="6.5" fontWeight="bold">RL</text>
              <text x="2" y="7" className={`text-[7.5px] font-black font-mono ${getTempColorClass(telemetry.tireRLTemp)}`}>{telemetry.tireRLTemp}°C</text>
              <text x="30" y="2" className="fill-slate-700 dark:fill-slate-300 font-bold font-mono text-[6.5px]" fontSize="6.5">{telemetry.tireRLPressure} PSI</text>
            </g>

            {/* RR Data Label */}
            <g transform="translate(104, 204)">
              <rect x="-2" y="-12" width="46" height="23" rx="2" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x="2" y="-2" className="fill-slate-500 dark:fill-slate-400" fontSize="6.5" fontWeight="bold">RR</text>
              <text x="2" y="7" className={`text-[7.5px] font-black font-mono ${getTempColorClass(telemetry.tireRRTemp)}`}>{telemetry.tireRRTemp}°C</text>
              <text x="30" y="2" className="fill-slate-700 dark:fill-slate-300 font-bold font-mono text-[6.5px]" fontSize="6.5">{telemetry.tireRRPressure} PSI</text>
            </g>
          </svg>
        </div>

        {/* Wear Stats column */}
        <div className="col-span-2 space-y-4 text-left pl-1">
          {/* Tire wear */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tire Wear</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono">{wearPercent}%</span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-2 flex">
              <div 
                className={`${wearColor} h-full rounded-full transition-all duration-500`}
                style={{ width: `${wearPercent}%` }}
              />
            </div>
          </div>

          {/* Laps estimate */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Estimated Laps</span>
            <p className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {telemetry.estimatedLaps} <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase ml-0.5">Laps</span>
            </p>
          </div>

          {/* Grip index */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Grip Level</span>
            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-sans tracking-wide">
              {telemetry.gripLevel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
