import { useEffect, useState } from "react";
import { TelemetryState } from "../types";

interface FooterBarProps {
  telemetry: TelemetryState;
}

export default function FooterBar({ telemetry }: FooterBarProps) {
  const [currentTime, setCurrentTime] = useState("");

  // Tick the local current clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer 
      id="app-footer" 
      className="bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 text-[10.5px] h-11 flex items-center shrink-0 overflow-x-auto relative z-10 font-bold px-4 md:px-6 shadow-[0_-2px_10px_rgba(0,0,0,0.02)] transition-colors duration-200"
    >
      <div className="flex items-center gap-4 min-w-max">
        {/* Red Session Info Badge */}
        <span className="bg-blue-600 text-white text-[9.5px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
          SESSION INFO
        </span>
 
        {/* Info items */}
        <div className="flex items-center gap-1.5 md:gap-4 font-mono">
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Track:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-bold">Kari Motor Speedway</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Session:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-bold">Practice 2</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Time:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-sans font-bold">{currentTime || "11:45:00 AM"}</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Air Temp:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-bold">28 °C</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Track Temp:</span>{" "}
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{32 + Math.floor(telemetry.motorTemp / 30)} °C</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Humidity:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-bold">60%</span>
          </div>
 
          <span className="text-slate-200 dark:text-slate-800 font-normal">|</span>
 
          <div>
            <span className="text-slate-400 dark:text-slate-500 font-bold uppercase">Wind:</span>{" "}
            <span className="text-slate-700 dark:text-slate-200 font-bold">12 km/h S</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
