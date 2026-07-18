import { 
  Flag, 
  Timer, 
  Gauge, 
  Activity, 
  Clock, 
  Trophy 
} from "lucide-react";
import { TelemetryState } from "../types";

interface KpiMetricsProps {
  telemetry: TelemetryState;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function KpiMetrics({ telemetry, isSimulating = true, isResetting = false }: KpiMetricsProps) {
  // Engine RPM percentage for the visual progress bar
  const rpmPercent = Math.min(100, (telemetry.rpm / 9000) * 100);

  // Speed percentage for speedometer look
  const speedPercent = Math.min(100, (telemetry.speed / 160) * 100);

  if (isResetting) {
    return (
      <div 
        id="kpi-metrics-row-skeleton" 
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between h-28 relative overflow-hidden shadow-sm">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-100/50 dark:via-slate-800/20 to-transparent -translate-x-full animate-pulse" />
            <div className="flex justify-between items-center">
              <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded w-16 animate-pulse" />
              <div className="w-4 h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            </div>
            <div className="mt-4 flex items-baseline gap-1.5">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-12 animate-pulse" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-6 animate-pulse" />
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 mt-3 rounded-full overflow-hidden">
              <div className="bg-blue-500/20 h-full rounded-full animate-pulse w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const pausedIndicator = !isSimulating && (
    <span className="text-[8px] font-extrabold tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-500/20 px-1 py-0.5 rounded uppercase animate-pulse">
      HOLD
    </span>
  );

  const pausedBorder = !isSimulating && (
    <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse" />
  );

  return (
    <div 
      id="kpi-metrics-row" 
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
    >
      {/* 1. CURRENT LAP */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-blue-300/60 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Current Lap</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Flag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{telemetry.lap}</span>
          <span className="text-slate-400 dark:text-slate-500 text-xs font-semibold">/ {telemetry.totalLaps}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase ml-1">Laps</span>
        </div>
        {/* Simple Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${!isSimulating ? "bg-amber-500 dark:bg-amber-600" : "bg-blue-600 dark:bg-blue-500"}`}
            style={{ width: `${(telemetry.lap / telemetry.totalLaps) * 100}%` }}
          />
        </div>
      </div>

      {/* 2. BEST LAP TIME */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-emerald-300/60 dark:hover:border-emerald-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Best Lap Time</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Timer className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight font-mono">{telemetry.bestLapTime}</span>
          <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase ml-0.5">Sec</span>
        </div>
        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-3">TARGET PACING: -0.420s</p>
      </div>

      {/* 3. CURRENT SPEED */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-blue-300/60 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Current Speed</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Gauge className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight font-mono">{telemetry.speed}</span>
          <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase ml-0.5">KM/H</span>
        </div>
        {/* Simple speed indicator */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-100 ${!isSimulating ? "bg-amber-500 dark:bg-amber-600" : "bg-blue-500 dark:bg-blue-400"}`}
            style={{ width: `${speedPercent}%` }}
          />
        </div>
      </div>

      {/* 4. ENGINE RPM */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-amber-300/60 dark:hover:border-amber-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Engine RPM</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Activity className="w-4 h-4 text-amber-500 dark:text-amber-400 animate-pulse" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight font-mono">{telemetry.rpm}</span>
          <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase ml-0.5">RPM</span>
        </div>
        {/* RPM Shift-light Indicator bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden flex gap-0.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const active = rpmPercent > i * 10;
            let barColor = !isSimulating ? "bg-amber-500 dark:bg-amber-600" : "bg-green-500 dark:bg-green-600";
            if (isSimulating && i >= 6 && i < 8) barColor = "bg-yellow-500 dark:bg-yellow-600";
            if (isSimulating && i >= 8) barColor = "bg-rose-500 dark:bg-rose-600 animate-pulse";
            
            return (
              <div 
                key={i} 
                className={`flex-1 h-full rounded-sm transition-all ${
                  active ? barColor : "bg-slate-200 dark:bg-slate-750"
                }`} 
              />
            );
          })}
        </div>
      </div>

      {/* 5. LAST LAP TIME */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-indigo-300/60 dark:hover:border-indigo-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Last Lap Time</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Clock className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight font-mono">{telemetry.lastLapTime}</span>
          <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase ml-0.5">Sec</span>
        </div>
        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-3">GAP TO LEADER: +1.104s</p>
      </div>

      {/* 6. POS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-blue-300/60 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300">
        {pausedBorder}
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">Position</span>
          <div className="flex items-center gap-1">
            {pausedIndicator}
            <Trophy className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight">{telemetry.pos}</span>
          <span className="text-slate-400 dark:text-slate-500 text-xs font-semibold">/ {telemetry.totalCompetitors}</span>
        </div>
        {/* Small podium layout preview */}
        <div className="flex items-end justify-between h-4 w-16 mt-3 ml-auto">
          <div className="w-4 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-t-sm" />
          <div className={`w-4 h-3.5 rounded-t-sm ${!isSimulating ? "bg-amber-500/80" : "bg-blue-600/80 dark:bg-blue-500/80"}`} />
          <div className="w-4 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-t-sm" />
        </div>
      </div>
    </div>
  );
}
