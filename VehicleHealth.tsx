import { useState } from "react";
import { TelemetryState } from "../types";
import { Activity, ShieldAlert, HeartPulse } from "lucide-react";

interface VehicleHealthProps {
  telemetry: TelemetryState;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function VehicleHealth({ telemetry, isSimulating = true, isResetting = false }: VehicleHealthProps) {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);

  if (isResetting) {
    return (
      <div 
        id="vehicle-health-skeleton" 
        className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full shadow-sm"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-emerald-500 animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32 animate-pulse" />
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-16 animate-pulse" />
        </div>
        <div className="relative flex-1 min-h-[220px] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800 p-4 mt-3">
          <div className="w-24 h-40 border-2 border-slate-200 dark:border-slate-800 rounded-2xl relative opacity-25 animate-pulse">
            <div className="absolute top-4 left-4 right-4 h-8 bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="absolute bottom-4 left-4 right-4 h-16 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-4 border-t-emerald-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <span className="text-[10px] font-mono font-black tracking-widest text-emerald-600 dark:text-emerald-400 animate-pulse">RUNNING DIAGNOSTICS</span>
          </div>
        </div>
      </div>
    );
  }

  // Derive component status
  const getMotorStatus = () => {
    if (telemetry.motorTemp > 80) return "Critical";
    if (telemetry.motorTemp > 72) return "Warning";
    return "Good";
  };

  const getBatteryStatus = () => {
    if (telemetry.batterySoC < 15) return "Critical";
    if (telemetry.batterySoC < 30) return "Warning";
    return "Good";
  };

  const getCoolingStatus = () => {
    // Correlates with motor temp & voltage
    if (telemetry.motorTemp > 78) return "Critical";
    if (telemetry.motorTemp > 65) return "Warning"; // Warning is standard in image
    return "Good";
  };

  const getBrakesStatus = () => {
    if (telemetry.brakePressure > 65) return "Warning";
    return "Good";
  };

  const getSuspensionStatus = () => "Good";
  const getSteeringStatus = () => "Good";

  const getStatusColorClass = (status: string) => {
    switch (status) {
      case "Good":
        return "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900/40";
      case "Warning":
        return "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-100 dark:border-amber-900/40";
      case "Critical":
        return "text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-100 dark:border-rose-900/40 animate-pulse";
      default:
        return "text-slate-400 dark:text-slate-600";
    }
  };

  const parts = [
    { id: "motor", name: "Motor", status: getMotorStatus(), details: `Temp: ${telemetry.motorTemp}°C, Efficiency: 94.6%, Current: 118A` },
    { id: "battery", name: "Battery", status: getBatteryStatus(), details: `SoC: ${telemetry.batterySoC}%, Cell Max: 39.4°C, Volts: ${telemetry.batteryVoltage}V` },
    { id: "cooling", name: "Cooling System", status: getCoolingStatus(), details: "Fan 1: 100% RPM, Flow Rate: 12.4 L/min, Heat Transfer optimal" },
    { id: "brakes", name: "Brakes", status: getBrakesStatus(), details: `Front Temp: 240°C, Brake Pressure: ${telemetry.brakePressure} bar` },
    { id: "suspension", name: "Suspension", status: getSuspensionStatus(), details: "Damper travel FL: 12mm, FR: 11mm, Roll Stability: high" },
    { id: "steering", name: "Steering", status: getSteeringStatus(), details: "Steering Angle: 8.4°, Torque feedback: 4.2Nm, Slip Angle FL: 1.1°" },
  ];

  return (
    <div 
      id="vehicle-health-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full relative overflow-hidden group hover:border-blue-300/30 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {!isSimulating && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-500/80 dark:bg-amber-500/60 animate-pulse z-10" />
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">VEHICLE HEALTH</h3>
        </div>
        {isSimulating ? (
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase font-mono tracking-widest">
            SYSTEM ACTIVE
          </span>
        ) : (
          <span className="text-[10px] text-amber-500 dark:text-amber-400 font-bold uppercase font-mono tracking-widest animate-pulse">
            SYSTEM FREEZE
          </span>
        )}
      </div>

      {/* Main Grid: Left is SVG car x-ray, right is stats list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 items-center flex-1">
        
        {/* SVG Formula Student wireframe */}
        <div className="relative flex items-center justify-center bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-3 rounded-lg h-[240px]">
          <svg 
            viewBox="0 0 200 360" 
            className="h-full w-auto drop-shadow-[0_4px_10px_rgba(16,185,129,0.05)]"
          >
            {/* Outline of Car Body (top view) */}
            <path 
              d="M100 30 L115 50 L115 110 L140 130 L135 180 L140 220 L130 300 L115 320 L100 330 L85 320 L70 300 L60 220 L65 180 L60 130 L85 110 L85 50 Z" 
              fill="none" 
              className="stroke-slate-400 dark:stroke-slate-600"
              strokeWidth="2.5" 
            />
            {/* Front wing outline */}
            <rect x="50" y="40" width="100" height="8" rx="2" className="fill-slate-200 dark:fill-slate-800" />
            <rect x="45" y="30" width="8" height="20" rx="1" className="fill-slate-400 dark:fill-slate-600" />
            <rect x="147" y="30" width="8" height="20" rx="1" className="fill-slate-400 dark:fill-slate-600" />

            {/* Rear wing outline */}
            <rect x="40" y="315" width="120" height="15" rx="2" className="fill-slate-200 dark:fill-slate-800" />
            <rect x="35" y="310" width="6" height="25" rx="1" className="fill-slate-400 dark:fill-slate-600" />
            <rect x="159" y="310" width="6" height="25" rx="1" className="fill-slate-400 dark:fill-slate-600" />

            {/* Wheels & Axles */}
            {/* Front Axle */}
            <line x1="100" y1="80" x2="35" y2="80" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="100" y1="80" x2="165" y2="80" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            {/* Rear Axle */}
            <line x1="100" y1="270" x2="35" y2="270" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
            <line x1="100" y1="270" x2="165" y2="270" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />

            {/* Wheel Drawings */}
            {/* FL wheel */}
            <rect x="25" y="55" width="20" height="50" rx="4" fill="#334155" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
            {/* FR wheel */}
            <rect x="155" y="55" width="20" height="50" rx="4" fill="#334155" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
            {/* RL wheel */}
            <rect x="20" y="245" width="25" height="55" rx="4" fill="#334155" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
            {/* RR wheel */}
            <rect x="155" y="245" width="25" height="55" rx="4" fill="#334155" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />

            {/* Internal parts representing sensors */}
            {/* Steering system */}
            <path d="M70 80 Q100 95 130 80" fill="none" stroke="#10B981" strokeWidth="1.5" className="opacity-80" />
            <circle cx="100" cy="88" r="4" fill="#10B981" className="animate-pulse" />

            {/* Accumulator Battery Pack (Middle) */}
            <rect x="75" y="145" width="50" height="70" rx="3" className="fill-slate-100 dark:fill-slate-900 stroke-emerald-500 opacity-80" strokeWidth="1.5" />
            <line x1="80" y1="165" x2="120" y2="165" stroke="#10B981" strokeWidth="1.5" />
            <line x1="80" y1="185" x2="120" y2="185" stroke="#10B981" strokeWidth="1.5" />
            <circle cx="100" cy="180" r="8" fill={getBatteryStatus() === "Good" ? "#10B981" : "#FBBF24"} opacity="0.65" />

            {/* Cooling System radiators */}
            <rect x="68" y="125" width="8" height="35" fill="#3B82F6" opacity="0.5" />
            <rect x="124" y="125" width="8" height="35" fill="#3B82F6" opacity="0.5" />
            {/* Glowing Cooling nodes */}
            <circle cx="72" cy="142" r="5" fill="#FBBF24" className="animate-pulse" />
            <circle cx="128" cy="142" r="5" fill="#FBBF24" className="animate-pulse" />

            {/* Motor (Rear-ish) */}
            <rect x="80" y="230" width="40" height="35" rx="2" className="fill-slate-200 dark:fill-slate-800 stroke-emerald-500" strokeWidth="1.5" />
            <circle cx="100" cy="248" r="6" fill={getMotorStatus() === "Good" ? "#10B981" : "#EF4444"} className="animate-pulse" />

            {/* Suspension springs (curly lines) */}
            {/* FL Spring */}
            <path d="M50 80 L62 80" stroke="#10B981" strokeWidth="1.5" />
            <path d="M138 80 L150 80" stroke="#10B981" strokeWidth="1.5" />
            {/* RL spring */}
            <path d="M45 270 L65 270" stroke="#10B981" strokeWidth="1.5" />
            <path d="M135 270 L155 270" stroke="#10B981" strokeWidth="1.5" />

            {/* Dynamic Sensor Glow Markers (Clickable overlay points) */}
            <g style={{ cursor: "pointer" }}>
              {/* Motor marker */}
              <circle cx="100" cy="248" r="12" fill="transparent" onClick={() => setSelectedPart("motor")} />
              {/* Battery marker */}
              <circle cx="100" cy="180" r="15" fill="transparent" onClick={() => setSelectedPart("battery")} />
              {/* Steering marker */}
              <circle cx="100" cy="88" r="10" fill="transparent" onClick={() => setSelectedPart("steering")} />
            </g>
          </svg>

          {/* Interactive detail overlay */}
          {selectedPart && (
            <div className="absolute inset-x-2 bottom-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 z-10 shadow-xl text-slate-700 dark:text-slate-300">
              <div className="flex items-center justify-between font-bold border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="text-slate-800 dark:text-slate-100 text-[10px] uppercase font-black">
                  {parts.find(p => p.id === selectedPart)?.name} Sensor Logs
                </span>
                <button onClick={() => setSelectedPart(null)} className="text-rose-600 dark:text-rose-400 text-[9px] hover:underline font-bold">
                  Close
                </button>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-1">
                {parts.find(p => p.id === selectedPart)?.details}
              </p>
            </div>
          )}
        </div>

        {/* Stats list with color badging */}
        <div className="space-y-2">
          {parts.map((p) => (
            <div 
              key={p.id}
              onClick={() => setSelectedPart(p.id)}
              className={`flex items-center justify-between p-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-900/60 cursor-pointer transition-all ${
                selectedPart === p.id ? "border-blue-300 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/25" : ""
              }`}
            >
              <div className="text-left leading-tight">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{p.name}</p>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold truncate max-w-[110px]">{p.details}</p>
              </div>
              <span className={`text-[10px] font-black tracking-wider px-2 py-0.5 rounded border uppercase ${getStatusColorClass(p.status)}`}>
                {p.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Health Score meter */}
      <div className="mt-4 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 p-3.5 rounded-xl">
        <div className="flex items-center gap-2.5 text-slate-400 dark:text-slate-500">
          <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Overall Diagnostics</p>
            <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">Accumulator loop closed</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">Overall Health</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">{telemetry.vehicleHealth}%</p>
        </div>
      </div>
    </div>
  );
}
