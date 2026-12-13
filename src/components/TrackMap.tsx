import { useState, useMemo } from "react";
import { getTrackPoint, TRACK_PATH } from "../utils/telemetrySimulator";
import { TelemetryState } from "../types";

interface TrackMapProps {
  telemetry: TelemetryState;
  isSimulating?: boolean;
  isResetting?: boolean;
}

const getTireRecommendation = (weather: "Sunny" | "Overcast" | "Raining", surfaceTemp: number) => {
  if (weather === "Raining") {
    return "Wet tyres required (Full Wets). Lower tire pressures.";
  }
  if (weather === "Overcast") {
    if (surfaceTemp < 20) {
      return "Slicks (Soft compound) - keep covers on before staging.";
    }
    return "Slicks (Soft/Medium compound). Monitor track dampness.";
  }
  if (surfaceTemp > 45) {
    return "Slicks (Hard compound) due to elevated track temp.";
  }
  if (surfaceTemp < 25) {
    return "Slicks (Soft compound) for rapid heat acquisition.";
  }
  return "Slicks (Medium compound) - optimal operating window.";
};

interface GripCalculation {
  gripPercent: number;
  status: "Excellent" | "Good" | "Fair" | "Low" | "Slippery";
  color: string;
}

const calculateGrip = (
  sectorNum: number, 
  weather: "Sunny" | "Overcast" | "Raining", 
  surfaceTemp: number
): GripCalculation => {
  let baseGrip = 95;
  if (weather === "Overcast") {
    baseGrip = 72;
  } else if (weather === "Raining") {
    baseGrip = 38;
  }

  let sectorMod = 0;
  if (sectorNum === 2) {
    sectorMod = weather === "Raining" ? -6 : -2;
  } else if (sectorNum === 3) {
    sectorMod = weather === "Raining" ? -3 : -1;
  }

  let tempMod = 0;
  if (surfaceTemp < 32) {
    tempMod = (surfaceTemp - 32) * 0.5;
  } else if (surfaceTemp > 44) {
    tempMod = (44 - surfaceTemp) * 0.4;
  } else {
    tempMod = (surfaceTemp - 32) * 0.2;
  }

  let gripPercent = Math.round(baseGrip + sectorMod + tempMod);
  gripPercent = Math.max(10, Math.min(100, gripPercent));

  let status: "Excellent" | "Good" | "Fair" | "Low" | "Slippery" = "Excellent";
  let color = "#10B981";
  
  if (gripPercent >= 85) {
    status = "Excellent";
    color = "#10B981";
  } else if (gripPercent >= 70) {
    status = "Good";
    color = "#3B82F6";
  } else if (gripPercent >= 55) {
    status = "Fair";
    color = "#F59E0B";
  } else if (gripPercent >= 35) {
    status = "Low";
    color = "#F97316";
  } else {
    status = "Slippery";
    color = "#EF4444";
  }

  return { gripPercent, status, color };
};

export default function TrackMap({ telemetry, isSimulating = true, isResetting = false }: TrackMapProps) {
  const [activeLayer, setActiveLayer] = useState<"Racing Line" | "Speed Heatmap" | "Braking Zones" | "Sectors" | "Grip Levels">("Grip Levels");
  const [weather, setWeather] = useState<"Sunny" | "Overcast" | "Raining">("Sunny");
  const [surfaceTemp, setSurfaceTemp] = useState<number>(38);

  const s1Grip = calculateGrip(1, weather, surfaceTemp);
  const s2Grip = calculateGrip(2, weather, surfaceTemp);
  const s3Grip = calculateGrip(3, weather, surfaceTemp);

  // Get car coordinates
  const carPoint = getTrackPoint(telemetry.trackPercentage);

  // SVG dimensions
  const width = 500;
  const height = 300;

  // Render segments of the track with styles based on selected layers
  // To keep it simple and efficient, we render the full path, and colorize it or draw extra overlays
  const trackD = "M50 180 L120 180 L220 180 L300 180 L380 170 Q420 130 390 80 L320 70 L240 80 L180 100 L150 140 L200 150 L260 130 Q290 110 250 165 L170 170 L100 150 L60 110 Q40 60 30 120 L40 160 Z";

  // Memoize static grid line elements for performance
  const gridLines = useMemo(() => {
    const xLines = Array.from({ length: 10 }).map((_, i) => (
      <line key={`x-${i}`} x1={(width / 10) * i} y1="0" x2={(width / 10) * i} y2={height} />
    ));
    const yLines = Array.from({ length: 6 }).map((_, i) => (
      <line key={`y-${i}`} x1="0" y1={(height / 6) * i} x2={width} y2={(height / 6) * i} />
    ));
    return [...xLines, ...yLines];
  }, [width, height]);

  if (isResetting) {
    return (
      <div 
        id="track-map-panel-skeleton" 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full shadow-sm"
      >
        <div className="flex justify-between items-center">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-48 animate-pulse" />
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-16 animate-pulse" />
        </div>
        <div className="relative flex-1 min-h-[220px] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800 p-4 mt-3">
          <svg viewBox="0 0 500 300" className="w-full h-full max-h-[200px] opacity-15 animate-pulse">
            <path d={trackD} fill="none" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <span className="text-[10px] font-mono font-black tracking-widest text-blue-600 dark:text-blue-400 animate-pulse">RE-CALIBRATING GPS</span>
          </div>
        </div>
      </div>
    );
  }

  // Coordinates of sector boundaries (indices of TRACK_PATH)
  // Sector 1: Start (idx 0) to Turn 3 (idx 6)
  // Sector 2: Turn 3 (idx 6) to Turn 9 (idx 13)
  // Sector 3: Turn 9 (idx 13) to End (idx 20)
  
  const getLayerDescription = () => {
    switch (activeLayer) {
      case "Racing Line":
        return "Optimal trajectory, late apex lines, curb utilization.";
      case "Speed Heatmap":
        return "Green indicates high-speed zones (>130 km/h), blue indicates low speed corners (<60 km/h).";
      case "Braking Zones":
        return "Red highlights heavy deceleration points requiring 40+ bar pressure.";
      case "Sectors":
        return "Green = Sector 1, Blue = Sector 2, Red/Orange = Sector 3.";
      case "Grip Levels":
        return `Sector grip level based on ${weather} weather and ${surfaceTemp}°C track temp. Rec: ${getTireRecommendation(weather, surfaceTemp)}`;
    }
  };

  return (
    <div 
      id="track-map-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full relative overflow-hidden group hover:border-emerald-500/30 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {!isSimulating && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse z-10" />
      )}
      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">TRACK MAP - KARI MOTOR SPEEDWAY</h3>
          {isSimulating ? (
            <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
              MAP LIVE
            </span>
          ) : (
            <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 animate-pulse">
              MAP PAUSED
            </span>
          )}
        </div>
      </div>

      {/* SVG Canvas Area with Floating Legend */}
      <div className="relative flex-1 min-h-[220px] flex items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800 p-4 mt-3">
        {/* SVG Drawing */}
        <svg 
          viewBox={`0 0 ${width} ${height}`} 
          className="w-full h-full max-h-[200px]"
        >
          {/* Grid Background Lines for Tech Vibe */}
          <g className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="0.5" strokeDasharray="5 5">
            {gridLines}
          </g>

          {/* Underlay shadow track path */}
          <path 
            d={trackD} 
            fill="none" 
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="18" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            opacity="1"
          />

          {/* Core Asphalt Racetrack base */}
          <path 
            d={trackD} 
            fill="none" 
            stroke="#334155" 
            strokeWidth="12" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Dynamic Layer Coloring */}
          {activeLayer === "Racing Line" && (
            <path 
              d={trackD} 
              fill="none" 
              stroke="#10B981" 
              strokeWidth="6" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeDasharray="15 5"
              className="opacity-90"
            />
          )}

          {activeLayer === "Speed Heatmap" && (
            // Colorized gradient simulated overlay (using multiple paths overlayed for heatmap effects)
            <g strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
              {/* High Speed (Green) Straights */}
              <path d="M50 180 L320 180" stroke="#10B981" fill="none" />
              <path d="M250 165 L170 170" stroke="#10B981" fill="none" />
              {/* Mid Speed (Yellow) Sweepers */}
              <path d="M320 180 L380 170 Q420 130 390 80" stroke="#F59E0B" fill="none" />
              <path d="M390 80 L320 70 L240 80" stroke="#3B82F6" fill="none" /> {/* Slow hairpin 1 */}
              <path d="M240 80 L180 100 L150 140" stroke="#F59E0B" fill="none" />
              <path d="M150 140 L200 150 L260 130 Q290 110 250 165" stroke="#3B82F6" fill="none" /> {/* S-curves */}
              <path d="M170 170 L100 150 L60 110" stroke="#F59E0B" fill="none" />
              <path d="M60 110 Q40 60 30 120" stroke="#3B82F6" fill="none" /> {/* Slow hairpin 2 */}
              <path d="M30 120 L40 160 Z" stroke="#10B981" fill="none" />
            </g>
          )}

          {activeLayer === "Braking Zones" && (
            <g strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
              {/* Braking highlights */}
              <path d="M320 180 L380 170 Q410 140 390 95" stroke="#EF4444" fill="none" strokeDasharray="10 4" />
              <path d="M210 90 L180 100 L150 140" stroke="#F59E0B" fill="none" strokeDasharray="10 4" />
              <path d="M280 120 Q290 110 250 165" stroke="#EF4444" fill="none" strokeDasharray="10 4" />
              <path d="M110 155 L100 150 L60 110" stroke="#F59E0B" fill="none" strokeDasharray="10 4" />
              <path d="M70 85 Q40 60 30 120" stroke="#EF4444" fill="none" strokeDasharray="10 4" />
            </g>
          )}

          {activeLayer === "Sectors" && (
            <g strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
              {/* Sector 1: green */}
              <path d="M50 180 L120 180 L220 180 L300 180 L380 170 Q420 130 390 80" stroke="#10B981" fill="none" />
              {/* Sector 2: blue */}
              <path d="M390 80 L320 70 L240 80 L180 100 L150 140 L200 150 L260 130 Q290 110 250 165" stroke="#3B82F6" fill="none" />
              {/* Sector 3: yellow/orange */}
              <path d="M250 165 L170 170 L100 150 L60 110 Q40 60 30 120 L40 160 Z" stroke="#F97316" fill="none" />
            </g>
          )}

          {activeLayer === "Grip Levels" && (
            <g strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
              {/* Sector 1: Grip levels based color */}
              <path d="M50 180 L120 180 L220 180 L300 180 L380 170 Q420 130 390 80" stroke={s1Grip.color} fill="none" />
              {/* Sector 2: Grip levels based color */}
              <path d="M390 80 L320 70 L240 80 L180 100 L150 140 L200 150 L260 130 Q290 110 250 165" stroke={s2Grip.color} fill="none" />
              {/* Sector 3: Grip levels based color */}
              <path d="M250 165 L170 170 L100 150 L60 110 Q40 60 30 120 L40 160 Z" stroke={s3Grip.color} fill="none" />
            </g>
          )}

          {/* Inner curb markers */}
          <path 
            d={trackD} 
            fill="none" 
            stroke="#FFFFFF" 
            strokeWidth="1.2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeDasharray="4 8"
          />

          {/* Sector label points on track */}
          <g fill="#FFFFFF" stroke="#000" strokeWidth="1" fontSize="9" fontWeight="bold">
            {/* Sector Markers */}
            <circle cx="390" cy="80" r="8" fill={activeLayer === "Grip Levels" ? s1Grip.color : "#10B981"} />
            <text x="390" y="83" fill={activeLayer === "Grip Levels" ? "#FFFFFF" : "#000000"} fontSize="8" textAnchor="middle">1</text>
            {activeLayer === "Grip Levels" && (
              <g transform="translate(390, 60)">
                <rect x="-18" y="-7" width="36" height="12" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="0.5" />
                <text x="0" y="2" fill="#FFFFFF" stroke="none" fontSize="7" fontWeight="black" textAnchor="middle">{s1Grip.gripPercent}%</text>
              </g>
            )}

            <circle cx="250" cy="165" r="8" fill={activeLayer === "Grip Levels" ? s2Grip.color : "#3B82F6"} />
            <text x="250" y="168" fill="#FFFFFF" fontSize="8" textAnchor="middle">2</text>
            {activeLayer === "Grip Levels" && (
              <g transform="translate(250, 145)">
                <rect x="-18" y="-7" width="36" height="12" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="0.5" />
                <text x="0" y="2" fill="#FFFFFF" stroke="none" fontSize="7" fontWeight="black" textAnchor="middle">{s2Grip.gripPercent}%</text>
              </g>
            )}

            <circle cx="50" cy="180" r="8" fill={activeLayer === "Grip Levels" ? s3Grip.color : "#F97316"} />
            <text x="50" y="183" fill="#FFFFFF" fontSize="8" textAnchor="middle">3</text>
            {activeLayer === "Grip Levels" && (
              <g transform="translate(50, 201)">
                <rect x="-18" y="-7" width="36" height="12" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="0.5" />
                <text x="0" y="2" fill="#FFFFFF" stroke="none" fontSize="7" fontWeight="black" textAnchor="middle">{s3Grip.gripPercent}%</text>
              </g>
            )}
          </g>

          {/* Car position dot/marker */}
          <g>
            {/* Pulsing beacon glow */}
            <circle 
              cx={carPoint.x} 
              cy={carPoint.y} 
              r="14" 
              fill={carPoint.isBraking ? "#EF4444" : "#2563EB"} 
              opacity="0.3"
              className="animate-ping"
            />
            {/* Outer halo */}
            <circle 
              cx={carPoint.x} 
              cy={carPoint.y} 
              r="8" 
              fill="#FFFFFF" 
              stroke={carPoint.isBraking ? "#EF4444" : "#2563EB"} 
              strokeWidth="2.5" 
            />
            {/* Inner Core */}
            <circle 
              cx={carPoint.x} 
              cy={carPoint.y} 
              r="4" 
              fill={carPoint.isBraking ? "#EF4444" : "#2563EB"} 
            />
            {/* Mini vector heading line */}
            <line 
              x1={carPoint.x} 
              y1={carPoint.y} 
              x2={carPoint.x + (telemetry.gForceY * 6)} 
              y2={carPoint.y - (telemetry.gForceX * 6)} 
              className="stroke-slate-900 dark:stroke-slate-100"
              strokeWidth="1.5" 
            />
          </g>

          {/* Start/Finish line checkered flag overlay */}
          <g transform="translate(40, 170)">
            <rect x="0" y="0" width="4" height="20" fill="#FFF" />
            <rect x="4" y="0" width="4" height="20" fill="#000" />
            <rect x="0" y="5" width="8" height="2" fill="#555" />
          </g>
        </svg>

        {/* Floating Layer Controls Panel (Top Right overlay on map) */}
        <div className="absolute top-3 right-3 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 backdrop-blur-sm z-10 text-[10px] space-y-1 w-[115px] shadow-md">
          <p className="text-slate-400 dark:text-slate-500 font-extrabold uppercase text-[8px] tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1 mb-1">MAP OVERLAYS</p>
          {(["Racing Line", "Speed Heatmap", "Braking Zones", "Sectors", "Grip Levels"] as const).map((layer) => (
            <label key={layer} className="flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-all py-0.5">
              <input
                type="radio"
                name="track-layer"
                checked={activeLayer === layer}
                onChange={() => setActiveLayer(layer)}
                className="accent-blue-600 w-2.5 h-2.5"
              />
              <span className={activeLayer === layer ? "font-extrabold text-slate-800 dark:text-slate-200 text-[9px]" : "text-[9px] font-semibold text-slate-500 dark:text-slate-500"}>{layer}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Weather and Track Temperature Simulation Panel */}
      <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800 p-3 rounded-lg mt-3 flex flex-col sm:flex-row gap-4 items-center justify-between text-[11px] shadow-inner">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-slate-400 dark:text-slate-500 font-extrabold uppercase text-[9px] tracking-wider shrink-0">Weather:</span>
          <div className="flex gap-1 w-full sm:w-auto">
            {(["Sunny", "Overcast", "Raining"] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWeather(w)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all w-full sm:w-auto flex items-center justify-center gap-1 border cursor-pointer ${
                  weather === w
                    ? "bg-blue-600 border-blue-600 text-white shadow-sm font-extrabold"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {w === "Sunny" && "☀️"}
                {w === "Overcast" && "☁️"}
                {w === "Raining" && "🌧️"}
                {w}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 max-w-[200px]">
          <span className="text-slate-400 dark:text-slate-500 font-extrabold uppercase text-[9px] tracking-wider shrink-0">Track Temp:</span>
          <div className="flex items-center gap-2 w-full">
            <input
              type="range"
              min="10"
              max="60"
              value={surfaceTemp}
              onChange={(e) => setSurfaceTemp(parseInt(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
            />
            <span className="font-mono font-bold text-slate-700 dark:text-slate-200 shrink-0 w-8 text-right">
              {surfaceTemp}°C
            </span>
          </div>
        </div>
      </div>

      {/* Layer description message */}
      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic mt-2 text-center">
        {getLayerDescription()}
      </p>

      {/* Racetrack Sector metrics dashboard row */}
      <div className="grid grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-3 rounded-lg mt-3 text-center shadow-inner">
        <div className="border-r border-slate-200 dark:border-slate-800">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">SECTOR 1</p>
          <p className="text-xs font-black text-emerald-600 font-mono mt-1">{telemetry.s1Time}s</p>
          <p className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 mt-0.5">Grip: <span style={{ color: s1Grip.color }}>{s1Grip.gripPercent}%</span></p>
        </div>
        <div className="border-r border-slate-200 dark:border-slate-800">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">SECTOR 2</p>
          <p className="text-xs font-black text-blue-600 font-mono mt-1">{telemetry.s2Time}s</p>
          <p className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 mt-0.5">Grip: <span style={{ color: s2Grip.color }}>{s2Grip.gripPercent}%</span></p>
        </div>
        <div className="border-r border-slate-200 dark:border-slate-800">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">SECTOR 3</p>
          <p className="text-xs font-black text-orange-600 font-mono mt-1">{telemetry.s3Time}s</p>
          <p className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 mt-0.5">Grip: <span style={{ color: s3Grip.color }}>{s3Grip.gripPercent}%</span></p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">BEST LAP</p>
          <p className="text-xs font-black text-slate-800 dark:text-slate-100 font-mono mt-1">{telemetry.bestLapTime}</p>
          <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">Cons: <span className="text-blue-600 dark:text-blue-400 font-extrabold">{weather === "Raining" ? "Wets" : "Slicks"}</span></p>
        </div>
      </div>
    </div>
  );
}
