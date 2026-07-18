import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ResponsiveContainer, AreaChart, Area, Tooltip as RechartsTooltip, XAxis, YAxis } from "recharts";

interface TelemetrySparklineProps {
  title: string;
  value: string | number;
  unit: string;
  colorClass: string;
  strokeColor: string;
  history: number[];
  minVal?: number;
  maxVal?: number;
}

const TelemetrySparkline = React.memo(function TelemetrySparkline({
  title,
  value,
  unit,
  colorClass,
  strokeColor,
  history,
  minVal = 0,
  maxVal = 100
}: TelemetrySparklineProps) {
  const [hoverState, setHoverState] = useState<{
    index: number;
    x: number;
    y: number;
    val: number;
    percentX: number;
  } | null>(null);

  // Generate points for SVG line
  const width = 180;
  const height = 45;
  const padding = 2;

  // Map history to x, y coordinates - optimized with useMemo
  const points = useMemo(() => {
    return history.map((val, idx) => {
      const x = padding + (idx / Math.max(1, history.length - 1)) * (width - padding * 2);
      
      // Scale y value
      const range = maxVal - minVal || 1;
      const clampedVal = Math.max(minVal, Math.min(maxVal, val));
      const y = height - padding - ((clampedVal - minVal) / range) * (height - padding * 2);
      
      return `${x},${y}`;
    }).join(" ");
  }, [history, minVal, maxVal]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (history.length < 2) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    const index = Math.round(clampedRatio * (history.length - 1));
    const val = history[index];
    
    // Map to SVG coordinate space
    const hoverX = padding + (index / Math.max(1, history.length - 1)) * (width - padding * 2);
    const range = maxVal - minVal || 1;
    const clampedVal = Math.max(minVal, Math.min(maxVal, val));
    const hoverY = height - padding - ((clampedVal - minVal) / range) * (height - padding * 2);
    const percentX = clampedRatio * 100;

    setHoverState({ index, x: hoverX, y: hoverY, val, percentX });
  };

  const handleMouseLeave = () => {
    setHoverState(null);
  };

  const formatValue = (v: number) => {
    if (title === "Throttle") return `${v}%`;
    if (title === "Motor Temperature") return `${v}°C`;
    return `${v} ${unit}`.trim();
  };

  return (
    <div 
      className="relative overflow-visible bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 flex flex-col justify-between hover:bg-slate-100/75 dark:hover:bg-slate-800/80 transition-all cursor-crosshair select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex justify-between items-start">
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{title}</span>
        <span className={`text-lg font-black font-mono tracking-tight ${colorClass}`}>
          {value} <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase ml-0.5">{unit}</span>
        </span>
      </div>
      
      {/* Sparkline Graph */}
      <div className="h-11 w-full mt-2 flex items-end relative overflow-visible">
        {history.length > 1 ? (
          <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
            {/* Ambient shadow gradient */}
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.1" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Area path */}
            {points && (
              <path
                d={`M ${padding},${height} L ${points} L ${width - padding},${height} Z`}
                fill={`url(#grad-${title.replace(/\s+/g, "")})`}
              />
            )}
            {/* Stroke path */}
            <polyline
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />

            {/* Vertical alignment guide when hovered */}
            {hoverState && (
              <line
                x1={hoverState.x}
                y1={0}
                x2={hoverState.x}
                y2={height}
                stroke="#94A3B8"
                strokeWidth="0.75"
                strokeDasharray="2,2"
              />
            )}

            {/* End point dot (only shown when not hovering) */}
            {history.length > 0 && points && !hoverState && (
              <circle
                cx={padding + ((history.length - 1) / Math.max(1, history.length - 1)) * (width - padding * 2)}
                cy={height - padding - ((Math.max(minVal, Math.min(maxVal, history[history.length - 1])) - minVal) / (maxVal - minVal || 1)) * (height - padding * 2)}
                r="3"
                fill={strokeColor}
                className="animate-ping"
              />
            )}

            {/* Interactive hover intersection dot */}
            {hoverState && (
              <>
                <circle
                  cx={hoverState.x}
                  cy={hoverState.y}
                  r="5"
                  fill={strokeColor}
                  fillOpacity="0.3"
                />
                <circle
                  cx={hoverState.x}
                  cy={hoverState.y}
                  r="2.5"
                  fill={strokeColor}
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
              </>
            )}
          </svg>
        ) : (
          <div className="text-[10px] text-slate-400 font-medium italic w-full text-center">Initializing...</div>
        )}
      </div>

      {/* Floating Animated Tooltip following mouse position */}
      <AnimatePresence>
        {hoverState && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 4 }}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
            className="absolute z-50 pointer-events-none bg-slate-900 text-white font-mono text-[9px] px-2 py-1 rounded shadow-md border border-slate-700/80"
            style={{
              left: `${hoverState.percentX}%`,
              transform: "translateX(-50%)",
              bottom: "100%",
              marginBottom: "6px"
            }}
          >
            <div className="flex flex-col items-center">
              <span className="font-extrabold whitespace-nowrap">{formatValue(hoverState.val)}</span>
              {/* Bottom pointer arrow */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-t-[3.5px] border-t-slate-900" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

const TelemetryRechartsChart = React.memo(function TelemetryRechartsChart({
  title,
  value,
  unit,
  colorClass,
  strokeColor,
  history,
  minVal = 0,
  maxVal = 100
}: TelemetrySparklineProps) {
  const chartData = useMemo(() => {
    return history.map((val, idx) => ({
      index: idx,
      value: val,
    }));
  }, [history]);

  const gradId = `recharts-grad-${title.replace(/\s+/g, "")}`;

  return (
    <div 
      className="relative overflow-visible bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 flex flex-col justify-between hover:bg-slate-100/75 dark:hover:bg-slate-800/80 transition-all cursor-crosshair select-none"
    >
      <div className="flex justify-between items-start">
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{title}</span>
        <span className={`text-lg font-black font-mono tracking-tight ${colorClass}`}>
          {value} <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase ml-0.5">{unit}</span>
        </span>
      </div>
      
      {/* Recharts Area Chart */}
      <div className="h-11 w-full mt-2 relative overflow-visible">
        {history.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart 
              data={chartData} 
              margin={{ top: 2, right: 2, left: 2, bottom: 2 }}
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="index" hide />
              <YAxis domain={[minVal, maxVal]} hide />
              <RechartsTooltip
                cursor={{
                  stroke: strokeColor,
                  strokeWidth: 1,
                  strokeDasharray: "2 2",
                }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const val = payload[0].value as number;
                    return (
                      <div className="bg-slate-900 dark:bg-slate-950 text-white font-mono text-[9px] px-2 py-1 rounded shadow-md border border-slate-700/80 flex flex-col items-center">
                        <span className="font-extrabold whitespace-nowrap">
                          {val} {unit}
                        </span>
                      </div>
                    );
                  }
                  return null;
                }}
                wrapperStyle={{ outline: "none", zIndex: 50 }}
                position={{ y: -30 }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={strokeColor}
                strokeWidth={2}
                fill={`url(#${gradId})`}
                isAnimationActive={false}
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: "#ffffff",
                  strokeWidth: 1,
                  fill: strokeColor,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-[10px] text-slate-400 font-medium italic w-full text-center py-2">Initializing...</div>
        )}
      </div>
    </div>
  );
});

interface LiveTelemetryProps {
  speedHistory: number[];
  rpmHistory: number[];
  throttleHistory: number[];
  brakeHistory: number[];
  batteryHistory: number[];
  motorTempHistory: number[];
  currentSpeed: number;
  currentRpm: number;
  currentThrottle: number;
  currentBrake: number;
  currentBattery: number;
  currentMotorTemp: number;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function LiveTelemetry({
  speedHistory,
  rpmHistory,
  throttleHistory,
  brakeHistory,
  batteryHistory,
  motorTempHistory,
  currentSpeed,
  currentRpm,
  currentThrottle,
  currentBrake,
  currentBattery,
  currentMotorTemp,
  isSimulating = true,
  isResetting = false
}: LiveTelemetryProps) {
  if (isResetting) {
    return (
      <div 
        id="live-telemetry-panel-skeleton" 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4 shadow-sm w-full"
      >
        <div className="flex justify-between items-center">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32 animate-pulse" />
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-20 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 flex flex-col justify-between h-24 relative overflow-hidden animate-pulse">
              <div className="flex justify-between items-start">
                <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded w-12" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16" />
              </div>
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded mt-3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div 
      id="live-telemetry-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4 shadow-sm transition-colors duration-200 relative overflow-hidden"
    >
      {!isSimulating && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse z-10" />
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Live Telemetry Feed</h3>
          {isSimulating ? (
            <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 animate-pulse">
              LIVE FEED
            </span>
          ) : (
            <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 animate-pulse">
              FEED HOLD
            </span>
          )}
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest font-mono">
          {isSimulating ? "Update: 100ms" : "SIMULATION PAUSED"}
        </span>
      </div>

      {/* Grid of sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <TelemetryRechartsChart
          title="Speed"
          value={currentSpeed}
          unit="km/h"
          colorClass="text-emerald-600"
          strokeColor="#10B981"
          history={speedHistory}
          minVal={0}
          maxVal={160}
        />
        <TelemetryRechartsChart
          title="Engine RPM"
          value={currentRpm}
          unit="rpm"
          colorClass="text-amber-600"
          strokeColor="#F59E0B"
          history={rpmHistory}
          minVal={0}
          maxVal={9000}
        />
        <TelemetrySparkline
          title="Throttle"
          value={`${currentThrottle}%`}
          unit=""
          colorClass="text-sky-600"
          strokeColor="#0EA5E9"
          history={throttleHistory}
          minVal={0}
          maxVal={100}
        />
        <TelemetrySparkline
          title="Brake Pressure"
          value={currentBrake}
          unit="bar"
          colorClass="text-rose-600"
          strokeColor="#EF4444"
          history={brakeHistory}
          minVal={0}
          maxVal={80}
        />
        <TelemetrySparkline
          title="Battery Voltage"
          value={currentBattery}
          unit="V"
          colorClass="text-indigo-600"
          strokeColor="#6366F1"
          history={batteryHistory}
          minVal={320}
          maxVal={400}
        />
        <TelemetrySparkline
          title="Motor Temperature"
          value={`${currentMotorTemp}°C`}
          unit=""
          colorClass="text-orange-600"
          strokeColor="#F97316"
          history={motorTempHistory}
          minVal={40}
          maxVal={90}
        />
      </div>
    </div>
  );
}
