import { useEffect, useState } from "react";
import { TelemetryState } from "../types";
import { Heart, Activity } from "lucide-react";

interface DriverHealthProps {
  telemetry: TelemetryState;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function DriverHealth({ telemetry, isSimulating = true, isResetting = false }: DriverHealthProps) {
  const [ecgPoints, setEcgPoints] = useState<string>("");
  const [ecgHistory, setEcgHistory] = useState<number[]>([]);

  // Simulate real-time beating heartbeat wave (ECG)
  useEffect(() => {
    let tickCount = 0;
    const interval = setInterval(() => {
      setEcgHistory((prev) => {
        if (!isSimulating) return prev;
        // Heartbeat pulse calculation
        // A standard ECG wave is a flat line with P-wave, QRS complex (spike up/down), T-wave
        // We simulate this based on the current heart rate (ticks per pulse)
        const bpm = telemetry.heartRate;
        const pulsePeriod = Math.max(12, Math.round(1800 / bpm)); // ticks per beat
        const relativeTick = tickCount % pulsePeriod;

        let nextY = 25; // baseline center
        if (relativeTick === 1) {
          nextY = 22; // P-wave (slight swell)
        } else if (relativeTick === 3) {
          nextY = 25;
        } else if (relativeTick === 4) {
          nextY = 26; // Q-dip
        } else if (relativeTick === 5) {
          nextY = 3; // R-spike (huge jump up!)
        } else if (relativeTick === 6) {
          nextY = 45; // S-dip (huge plunge down!)
        } else if (relativeTick === 7) {
          nextY = 25;
        } else if (relativeTick === 9) {
          nextY = 20; // T-wave (mid swell)
        } else if (relativeTick === 11) {
          nextY = 25;
        } else {
          // flat-line drift noise
          nextY = 25 + (Math.random() - 0.5) * 1.5;
        }

        const nextHist = [...prev, nextY];
        if (nextHist.length > 50) {
          nextHist.shift();
        }
        return nextHist;
      });

      if (isSimulating) {
        tickCount++;
      }
    }, 50); // fast ECG ticker

    return () => clearInterval(interval);
  }, [telemetry.heartRate, isSimulating]);

  // Map ECG history to SVG line string
  useEffect(() => {
    const width = 160;
    const points = ecgHistory.map((val, idx) => {
      const x = (idx / Math.max(1, ecgHistory.length - 1)) * width;
      return `${x},${val}`;
    }).join(" ");
    setEcgPoints(points);
  }, [ecgHistory]);

  if (isResetting) {
    return (
      <div 
        id="driver-health-skeleton" 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full shadow-sm"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-28 animate-pulse" />
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-16 animate-pulse" />
        </div>
        <div className="relative flex-1 min-h-[220px] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800 p-4 mt-3">
          <div className="w-48 h-10 border-b border-dashed border-slate-200 dark:border-slate-800 relative opacity-20">
            <div className="absolute left-1/3 w-4 h-8 bg-rose-500 rounded-full animate-ping" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-4 border-t-rose-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <span className="text-[10px] font-mono font-black tracking-widest text-rose-600 dark:text-rose-400 animate-pulse">RE-SYNCING BIOMETRICS</span>
          </div>
        </div>
      </div>
    );
  }

  // Derive G-Force bounds (clamped to circle bounds)
  const gMax = 2.5; // Max Gs shown in circle
  const gCircleRadius = 40;
  // Map telemetry G-force (e.g. gForceX, gForceY) to offset pixels inside circle
  const xOffset = (telemetry.gForceX / gMax) * gCircleRadius;
  const yOffset = (telemetry.gForceY / gMax) * gCircleRadius;

  return (
    <div 
      id="driver-health-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full relative overflow-hidden group hover:border-blue-300/30 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {!isSimulating && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse z-10" />
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className={`w-4 h-4 text-blue-600 dark:text-blue-400 ${isSimulating ? "animate-pulse" : ""}`} />
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">DRIVER HEALTH & VITALS</h3>
        </div>
        {isSimulating ? (
          <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 animate-pulse">
            BIOMONITOR
          </span>
        ) : (
          <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 animate-pulse">
            BIO HOLD
          </span>
        )}
      </div>

      {/* Grid: Driver schematic, stats details, active G-Force circle */}
      <div className="grid grid-cols-5 gap-3 mt-4 items-center flex-1">
        
        {/* Silhouette schematic & G-Force Bubble */}
        <div className="col-span-3 relative flex items-center justify-center bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-3 rounded-lg h-[240px] overflow-hidden">
          
          {/* Stylized Human Driver outline */}
          <svg viewBox="0 0 100 180" className="h-full w-auto text-blue-200 dark:text-blue-950 opacity-70">
            {/* Outline helmet */}
            <circle cx="50" cy="30" r="16" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M40 32 L60 32" stroke="currentColor" strokeWidth="1.5" />
            {/* Neck */}
            <line x1="50" y1="46" x2="50" y2="56" stroke="currentColor" strokeWidth="1.5" />
            {/* Spine & Ribs */}
            <line x1="50" y1="56" x2="50" y2="130" stroke="currentColor" strokeWidth="1.5" />
            <path d="M30 65 L70 65" stroke="currentColor" strokeWidth="1.5" />
            <path d="M32 85 L68 85" stroke="currentColor" strokeWidth="1.5" />
            <path d="M35 105 L65 105" stroke="currentColor" strokeWidth="1.5" />
            <path d="M40 125 L60 125" stroke="currentColor" strokeWidth="1.5" />
            {/* Pelvis & Legs seated */}
            <path d="M25 145 L75 145" stroke="currentColor" strokeWidth="1.5" />
            <path d="M30 145 L15 170" stroke="currentColor" strokeWidth="1.5" />
            <path d="M70 145 L85 170" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          {/* Biomonitor Hotspots overlay */}
          <div className="absolute top-[28%] left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-650/20 dark:bg-blue-400/20 border border-blue-600 dark:border-blue-400 flex items-center justify-center animate-ping pointer-events-none" />
          <div className="absolute top-[28%] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-500 border border-white/40 dark:border-slate-900/40 pointer-events-none" />

          {/* Floating real-time G-Force Crosshairs Circle */}
          <div className="absolute bottom-3 right-3 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 backdrop-blur-sm shadow-xl w-28 text-center z-10">
            <span className="text-[8px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block border-b border-slate-100 dark:border-slate-800 pb-1 mb-1.5 font-mono">G-Force (Gs)</span>
            
            {/* Circle Crosshair */}
            <div className="relative w-16 h-16 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto bg-slate-50 dark:bg-slate-950/40">
              {/* Outer circle bound */}
              <div className="absolute inset-2 rounded-full border border-slate-300 dark:border-slate-700 border-dashed" />
              {/* Horizontal / Vertical crosshairs */}
              <svg className="absolute inset-0 w-full h-full">
                <line x1="0" y1="32" x2="64" y2="32" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="0.5" />
                <line x1="32" y1="0" x2="32" y2="64" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="0.5" />
              </svg>
              
              {/* G Point (Responsive Ball) */}
              <div 
                className="absolute w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,0.6)] border border-white/50 dark:border-slate-900/50 transition-all duration-100 ease-out"
                style={{ 
                  transform: `translate(${xOffset}px, ${-yOffset}px)` 
                }}
              />
            </div>

            <div className="flex justify-between items-center text-[9px] font-mono font-black text-slate-700 dark:text-slate-300 mt-1.5 px-0.5">
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">L: {telemetry.gForceX}G</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">P: {telemetry.gForceY}G</span>
            </div>
          </div>
        </div>

        {/* Driver Vitals Panel */}
        <div className="col-span-2 space-y-3.5 text-left pl-1">
          {/* Heart rate beating panel */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 relative overflow-hidden shadow-inner">
            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
              <span className="text-[9px] font-bold uppercase tracking-wider">Heart Rate</span>
              <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
            </div>
            <p className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono leading-none mt-1">
              {telemetry.heartRate} <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold font-sans">bpm</span>
            </p>

            {/* Running ECG canvas/SVG wave */}
            <div className="h-10 w-full mt-2.5 bg-white dark:bg-slate-950 rounded border border-slate-150 dark:border-slate-800 flex items-center overflow-hidden p-1">
              {ecgPoints ? (
                <svg className="w-full h-full text-blue-600 dark:text-blue-400" viewBox="0 0 160 50">
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    className="stroke-blue-600 dark:stroke-blue-400"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={ecgPoints}
                  />
                </svg>
              ) : (
                <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold italic block mx-auto">Calibrating...</span>
              )}
            </div>
          </div>

          {/* SpO2 */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">SpO2 Oxygen</span>
            <p className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {telemetry.spo2}% <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase ml-0.5 font-sans">Optimal</span>
            </p>
          </div>

          {/* Stress level */}
          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-3.5 space-y-1 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Stress Level</span>
            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-sans tracking-wide">
              {telemetry.stressLevel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
