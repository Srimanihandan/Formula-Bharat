import { useState, useEffect, useRef } from "react";
import { Timer, Trophy, Clock, Milestone, Zap, ChevronDown, ChevronUp, History, X, Download, Trash2, Filter, BarChart3, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TelemetryState } from "../types";

interface LapTimerProps {
  telemetry: TelemetryState;
  isSimulating: boolean;
  isResetting: boolean;
}

interface LapRecord {
  id: string;
  sessionIndex: number;
  lapNumber: number;
  time: string;
  s1: string;
  s2: string;
  s3: string;
  isBest: boolean;
  timestamp: string;
}

export default function LapTimer({ telemetry, isSimulating, isResetting }: LapTimerProps) {
  const [sessionMs, setSessionMs] = useState<number>(0);
  const [lapMs, setLapMs] = useState<number>(0);
  const [lapHistory, setLapHistory] = useState<LapRecord[]>([]);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState<boolean>(false);

  // New Audit Log & Master History States
  const [historicalLaps, setHistoricalLaps] = useState<LapRecord[]>([]);
  const [currentSessionIndex, setCurrentSessionIndex] = useState<number>(1);
  const [isLogPanelOpen, setIsLogPanelOpen] = useState<boolean>(false);
  const [filterSession, setFilterSession] = useState<string>("all");

  const prevLapRef = useRef<number>(telemetry.lap);
  const prevIsResettingRef = useRef<boolean>(isResetting);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to format ms to "MM:SS.CC" (Minutes, Seconds, Centiseconds)
  const formatTime = (totalMs: number) => {
    const mins = Math.floor(totalMs / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const centis = Math.floor((totalMs % 1000) / 10);
    
    const minStr = mins.toString().padStart(2, "0");
    const secStr = secs.toString().padStart(2, "0");
    const centiStr = centis.toString().padStart(2, "0");
    
    return `${minStr}:${secStr}.${centiStr}`;
  };

  const getTimestamp = () => {
    const now = new Date();
    return now.toTimeString().split(' ')[0]; // HH:MM:SS
  };

  const parseTimeToMs = (timeStr: string): number => {
    try {
      const parts = timeStr.split(":");
      if (parts.length < 2) return 0;
      const mins = parseInt(parts[0], 10);
      const secs = parseFloat(parts[1]);
      return mins * 60000 + secs * 1000;
    } catch (e) {
      return 0;
    }
  };

  // Populate initial history when component mounts to look rich and realistic
  useEffect(() => {
    const currentLapNum = telemetry.lap;
    const session1Laps: LapRecord[] = [];
    const nowMs = Date.now();
    
    // Generate realistic times for previous laps in Session 1
    const s1Base = 22.1;
    const s2Base = 24.4;
    const s3Base = 16.5;

    for (let i = 1; i < currentLapNum; i++) {
      const s1 = (s1Base + (Math.random() - 0.5) * 0.4).toFixed(3);
      const s2 = (s2Base + (Math.random() - 0.5) * 0.4).toFixed(3);
      const s3 = (s3Base + (Math.random() - 0.5) * 0.3).toFixed(3);
      
      const totalS = parseFloat(s1) + parseFloat(s2) + parseFloat(s3);
      const minStr = Math.floor(totalS / 60);
      const secStr = (totalS % 60).toFixed(3).padStart(6, "0");
      const timeStr = `${minStr}:${secStr}`;

      const timestamp = new Date(nowMs - (currentLapNum - i) * 65000).toTimeString().split(' ')[0];

      session1Laps.push({
        id: `lap-1-${i}-${nowMs - (currentLapNum - i) * 65000}`,
        sessionIndex: 1,
        lapNumber: i,
        time: timeStr,
        s1,
        s2,
        s3,
        isBest: false,
        timestamp,
      });
    }

    // Set best lap indicator
    if (session1Laps.length > 0) {
      let bestIdx = 0;
      let minTime = Infinity;
      session1Laps.forEach((lap, idx) => {
        const parts = lap.time.split(":");
        const secVal = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
        if (secVal < minTime) {
          minTime = secVal;
          bestIdx = idx;
        }
      });
      session1Laps[bestIdx].isBest = true;
    }

    const reversedSession1 = [...session1Laps].reverse();
    setHistoricalLaps(reversedSession1);
    setLapHistory(reversedSession1); // latest laps on top
    
    // Estimate initial session elapsed time
    const averageLapMs = 64300; // ~1m 4s
    setSessionMs((currentLapNum - 1) * averageLapMs + (telemetry.trackPercentage / 100) * averageLapMs);
    setLapMs((telemetry.trackPercentage / 100) * averageLapMs);
  }, []);

  // Update session & lap stopwatches when simulating
  useEffect(() => {
    if (isSimulating) {
      const intervalMs = 30; // High resolution tick
      timerIntervalRef.current = setInterval(() => {
        setSessionMs((prev) => prev + intervalMs);
        setLapMs((prev) => prev + intervalMs);
      }, intervalMs);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isSimulating]);

  // Handle lap boundary transition and reset/record times
  useEffect(() => {
    const prevLap = prevLapRef.current;
    const currentLap = telemetry.lap;

    if (currentLap !== prevLap) {
      // Lap completed!
      const completedS1 = telemetry.s1Time || "22.134";
      const completedS2 = telemetry.s2Time || "24.521";
      const completedS3 = telemetry.s3Time || "16.590";
      const completedTotalTime = telemetry.lastLapTime || "1:04.321";

      const newLapRecord: LapRecord = {
        id: `lap-${currentSessionIndex}-${prevLap}-${Date.now()}`,
        sessionIndex: currentSessionIndex,
        lapNumber: prevLap,
        time: completedTotalTime,
        s1: completedS1,
        s2: completedS2,
        s3: completedS3,
        isBest: false,
        timestamp: getTimestamp(),
      };

      // Add to session lapHistory
      setLapHistory((prevHistory) => {
        const updated = [newLapRecord, ...prevHistory];
        
        let minTime = Infinity;
        let bestIdx = -1;
        updated.forEach((lap, idx) => {
          const parts = lap.time.split(":");
          const secVal = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
          if (secVal < minTime) {
            minTime = secVal;
            bestIdx = idx;
          }
        });

        return updated.map((lap, idx) => ({
          ...lap,
          isBest: idx === bestIdx
        }));
      });

      // Also append to the cumulative master history across sessions
      setHistoricalLaps((prevMaster) => {
        const updatedMaster = [newLapRecord, ...prevMaster];
        
        // Re-evaluate best lap within each session across the entire history
        const bestTimeBySession: Record<number, { minTime: number; id: string }> = {};
        
        updatedMaster.forEach((lap) => {
          const parts = lap.time.split(":");
          const secVal = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
          if (!bestTimeBySession[lap.sessionIndex] || secVal < bestTimeBySession[lap.sessionIndex].minTime) {
            bestTimeBySession[lap.sessionIndex] = { minTime: secVal, id: lap.id };
          }
        });

        return updatedMaster.map((lap) => ({
          ...lap,
          isBest: bestTimeBySession[lap.sessionIndex]?.id === lap.id
        }));
      });

      // Reset lap stopwatch back to zero
      setLapMs(0);
      prevLapRef.current = currentLap;
    }
  }, [telemetry.lap, telemetry.lastLapTime, telemetry.s1Time, telemetry.s2Time, telemetry.s3Time, currentSessionIndex]);

  // Handle Global Reset & Transition tracking to increment sessionIndex
  useEffect(() => {
    if (isResetting && !prevIsResettingRef.current) {
      setSessionMs(0);
      setLapMs(0);
      setLapHistory([]);
      prevLapRef.current = telemetry.lap;
      
      // Increment session index cleanly once per reset action
      setCurrentSessionIndex((prev) => prev + 1);
    }
    prevIsResettingRef.current = isResetting;
  }, [isResetting, telemetry.lap]);

  // Active sector highlight
  const getSectorStatus = (secNum: number) => {
    const currentSector = telemetry.sector;
    if (currentSector === secNum) return "active";
    if (currentSector > secNum) return "completed";
    return "pending";
  };

  // Get list of unique session numbers for dropdown filter
  const uniqueSessions = Array.from(new Set(historicalLaps.map(lap => lap.sessionIndex))).sort((a: number, b: number) => b - a);

  // Filter master log list
  const filteredLaps = historicalLaps.filter((lap) => {
    if (filterSession === "all") return true;
    return lap.sessionIndex === parseInt(filterSession, 10);
  });

  // Calculate master statistics across the entire logged history
  const getMasterBestLap = () => {
    if (historicalLaps.length === 0) return "--:--.--";
    let minTime = Infinity;
    let bestLapStr = "--:--.--";
    
    historicalLaps.forEach((lap) => {
      const ms = parseTimeToMs(lap.time);
      if (ms < minTime && ms > 0) {
        minTime = ms;
        bestLapStr = lap.time;
      }
    });
    return bestLapStr;
  };

  const getMasterAverageLap = () => {
    if (historicalLaps.length === 0) return "--:--.--";
    const totalMs = historicalLaps.reduce((acc, lap) => acc + parseTimeToMs(lap.time), 0);
    const avgMs = totalMs / historicalLaps.length;
    return formatTime(avgMs);
  };

  // Export full logs to CSV
  const handleExportCSV = () => {
    const headers = ["Session Index", "Lap Number", "Lap Time", "Sector 1", "Sector 2", "Sector 3", "Session Best", "Timestamp Completed"];
    const rows = historicalLaps.map((lap) => [
      `Session #${lap.sessionIndex}`,
      `Lap ${lap.lapNumber}`,
      lap.time,
      lap.s1,
      lap.s2,
      lap.s3,
      lap.isBest ? "TRUE" : "FALSE",
      lap.timestamp
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `FStudent_Telemetry_Session_Audit_Logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear Audit Log History
  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to delete all historical logs across all sessions?")) {
      setHistoricalLaps([]);
      setLapHistory([]);
      setCurrentSessionIndex(1);
    }
  };

  const bestLapRecord = lapHistory.find(l => l.isBest);

  return (
    <div 
      id="lap-timer-dashboard-card" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm p-4 md:p-6 transition-all duration-200 overflow-hidden relative"
    >
      {/* Decorative gradient glow top edge */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />

      {/* Top Section: Real-time Stats & Stopwatches */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left Widget: Current Lap Timer display */}
        <div className="col-span-1 md:col-span-5 flex flex-col justify-center border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 pb-4 md:pb-0 pr-0 md:pr-6">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="flex h-2 w-2 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSimulating ? "bg-emerald-500" : "bg-amber-500"}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isSimulating ? "bg-emerald-500" : "bg-amber-500"}`}></span>
            </span>
            <span className="text-[10px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">
              LIVE LAP TIMER (SESSION #{currentSessionIndex})
            </span>
          </div>
          
          <div className="flex items-baseline gap-2">
            <span className="text-4xl md:text-5xl font-black font-mono tracking-tight text-slate-800 dark:text-white">
              {formatTime(lapMs).split(".")[0]}
            </span>
            <span className="text-xl md:text-2xl font-bold font-mono text-indigo-500 dark:text-indigo-400">
              .{formatTime(lapMs).split(".")[1]}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <Milestone className="w-3.5 h-3.5 text-blue-500" />
              <span>Sector {telemetry.sector}</span>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3].map((sec) => {
                const status = getSectorStatus(sec);
                return (
                  <div
                    key={sec}
                    className={`w-4 h-1.5 rounded-full transition-all duration-300 ${
                      status === "active"
                        ? "bg-indigo-500 animate-pulse w-6"
                        : status === "completed"
                        ? "bg-emerald-500"
                        : "bg-slate-200 dark:bg-slate-800"
                    }`}
                    title={`Sector ${sec}: ${status}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Widget: Total Session Time & Sector Times */}
        <div className="col-span-1 md:col-span-4 flex flex-col justify-center space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-bold uppercase tracking-wider">Session Elapsed</span>
            </div>
            <span className="text-base font-black font-mono text-slate-700 dark:text-slate-300">
              {formatTime(sessionMs)}
            </span>
          </div>

          <div className="border-t border-dashed border-slate-100 dark:border-slate-800 pt-2.5 grid grid-cols-3 gap-2">
            <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-lg p-2 text-center">
              <span className="text-[9px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono block">S1 TIME</span>
              <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-200">{telemetry.s1Time || "--.---"}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-lg p-2 text-center">
              <span className="text-[9px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono block">S2 TIME</span>
              <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-200">{telemetry.s2Time || "--.---"}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 rounded-lg p-2 text-center">
              <span className="text-[9px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono block">S3 TIME</span>
              <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-200">{telemetry.s3Time || "--.---"}</span>
            </div>
          </div>
        </div>

        {/* Right Widget: Best Lap & Summary Info */}
        <div className="col-span-1 md:col-span-3 flex flex-col justify-center space-y-2">
          <div className="flex items-center justify-between p-2.5 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 rounded-xl">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-emerald-500 animate-bounce-slow" />
              <span className="text-[10px] font-extrabold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">BEST LAP</span>
            </div>
            <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">
              {bestLapRecord ? bestLapRecord.time : telemetry.bestLapTime || "01:03.245"}
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-xl">
            <div className="flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-extrabold tracking-wider text-blue-600 dark:text-blue-400 uppercase">LAST LAP</span>
            </div>
            <span className="text-sm font-black font-mono text-blue-600 dark:text-blue-400">
              {telemetry.lastLapTime || "01:04.321"}
            </span>
          </div>
        </div>

      </div>

      {/* Accordion Toggle for Lap History & Audit Panel */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 justify-between items-center">
        <div className="flex items-center gap-3">
          <button
            id="lap-history-accordion-toggle"
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="flex items-center gap-2 text-xs font-black tracking-widest text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 uppercase transition-colors"
          >
            <History className="w-3.5 h-3.5" />
            <span>SESSION TIMELINE ({lapHistory.length})</span>
            {isHistoryExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <span className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:inline-block" />

          {/* Audit Log Side-Panel Trigger Button */}
          <button
            id="audit-log-panel-trigger"
            onClick={() => setIsLogPanelOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/60 dark:border-indigo-900/40 rounded-full text-[10px] font-black tracking-wider text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/80 uppercase transition-all duration-150"
          >
            <BarChart3 className="w-3 h-3 text-indigo-500" />
            <span>VIEW TELEMETRY AUDIT LOG</span>
          </button>
        </div>

        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono">
          LAP {telemetry.lap} / {telemetry.totalLaps}
        </span>
      </div>

      {/* Expanded Lap History Area */}
      {isHistoryExpanded && (
        <div className="mt-3 overflow-hidden border border-slate-100 dark:border-slate-800 rounded-xl transition-all duration-300">
          <div className="max-h-60 overflow-y-auto scrollbar-thin">
            {lapHistory.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 font-semibold font-mono">
                NO LAPS RECORDED IN THIS SESSION YET
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    <th className="p-3">LAP</th>
                    <th className="p-3">LAP TIME</th>
                    <th className="p-3">SECTOR 1</th>
                    <th className="p-3">SECTOR 2</th>
                    <th className="p-3">SECTOR 3</th>
                    <th className="p-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono font-medium text-slate-600 dark:text-slate-300">
                  {lapHistory.map((lap) => (
                    <tr 
                      key={lap.id}
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors ${
                        lap.isBest ? "bg-emerald-50/40 dark:bg-emerald-950/10 font-bold" : ""
                      }`}
                    >
                      <td className="p-3 text-slate-800 dark:text-slate-100 font-black">
                        #{lap.lapNumber.toString().padStart(2, "0")}
                      </td>
                      <td className="p-3">
                        <span className={lap.isBest ? "text-emerald-500 dark:text-emerald-400 font-black" : "text-slate-700 dark:text-slate-200"}>
                          {lap.time}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400">{lap.s1}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400">{lap.s2}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400">{lap.s3}</td>
                      <td className="p-3 text-right">
                        {lap.isBest ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30 uppercase tracking-wider">
                            <Trophy className="w-2.5 h-2.5" /> FASTEST
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-700/40 uppercase tracking-wider">
                            COMPLETE
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Slide-over Telemetry Audit Side-Panel */}
      <AnimatePresence>
        {isLogPanelOpen && (
          <>
            {/* Dark blur backdrop */}
            <motion.div
              id="audit-log-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLogPanelOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50"
            />

            {/* Panel Drawer */}
            <motion.div
              id="audit-log-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md sm:max-w-lg md:max-w-xl bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 shadow-2xl z-50 flex flex-col overflow-hidden text-slate-800 dark:text-white"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black tracking-tight text-slate-800 dark:text-white">
                      Telemetry Audit Log
                    </h2>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wide uppercase font-mono mt-0.5">
                      Session index & Lap records tracker
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsLogPanelOpen(false)}
                  className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Master Dashboard Statistics */}
              <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3 shadow-sm relative overflow-hidden">
                  <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 block uppercase font-mono tracking-wider">ALL-TIME BEST</span>
                  <span className="text-sm font-black font-mono text-emerald-500 dark:text-emerald-400 mt-1 block">
                    {getMasterBestLap()}
                  </span>
                  <Trophy className="absolute right-2 bottom-1 w-8 h-8 text-emerald-500/10" />
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3 shadow-sm relative overflow-hidden">
                  <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 block uppercase font-mono tracking-wider">LAPS RECORDED</span>
                  <span className="text-sm font-black font-mono text-indigo-500 dark:text-indigo-400 mt-1 block">
                    {historicalLaps.length}
                  </span>
                  <Timer className="absolute right-2 bottom-1 w-8 h-8 text-indigo-500/10" />
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3 shadow-sm relative overflow-hidden">
                  <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 block uppercase font-mono tracking-wider">AVG LAP TIME</span>
                  <span className="text-sm font-black font-mono text-slate-700 dark:text-slate-200 mt-1 block">
                    {getMasterAverageLap()}
                  </span>
                  <Clock className="absolute right-2 bottom-1 w-8 h-8 text-slate-500/10" />
                </div>
              </div>

              {/* Controls bar */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 items-center justify-between bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono">FILTER</span>
                  <select
                    value={filterSession}
                    onChange={(e) => setFilterSession(e.target.value)}
                    className="text-xs font-bold font-mono bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-700 dark:text-slate-200"
                  >
                    <option value="all">ALL SESSIONS</option>
                    {uniqueSessions.map((idx) => (
                      <option key={idx} value={idx}>SESSION #{idx}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {historicalLaps.length > 0 && (
                    <button
                      onClick={handleExportCSV}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black tracking-wider uppercase transition-all duration-150 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>EXPORT CSV</span>
                    </button>
                  )}

                  <button
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 text-[11px] font-black tracking-wider uppercase transition-all duration-150"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>RESET LOG</span>
                  </button>
                </div>
              </div>

              {/* Log Timeline Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin bg-slate-50/30 dark:bg-slate-950/10">
                {filteredLaps.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-center text-slate-400 dark:text-slate-500 space-y-2">
                    <History className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                    <p className="text-xs font-black font-mono uppercase tracking-widest">
                      No Records Found
                    </p>
                    <p className="text-[11px] font-medium max-w-xs leading-relaxed text-slate-400/80">
                      Start the telemetry simulator or complete a circuit lap to register audit log sessions.
                    </p>
                  </div>
                ) : (
                  <div className="relative border-l-2 border-indigo-100 dark:border-indigo-950 ml-4 pl-6 space-y-6">
                    {filteredLaps.map((lap, idx) => {
                      // Determine if this lap is the overall fastest
                      const overallBest = lap.time === getMasterBestLap();

                      return (
                        <div key={lap.id} className="relative group">
                          {/* Chrono Node dot */}
                          <div className={`absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full border-2 bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm transition-all duration-200 group-hover:scale-110 ${
                            overallBest 
                              ? "border-emerald-500 text-emerald-500 ring-4 ring-emerald-500/10" 
                              : lap.isBest 
                              ? "border-amber-500 text-amber-500" 
                              : "border-indigo-400 text-indigo-400"
                          }`}>
                            {overallBest ? (
                              <Star className="w-2.5 h-2.5 fill-current" />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-current" />
                            )}
                          </div>

                          {/* Record Card */}
                          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 shadow-sm transition-all duration-200 hover:border-slate-200 dark:hover:border-indigo-950">
                            
                            {/* Card Topline header */}
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black tracking-wider text-indigo-500 dark:text-indigo-400 font-mono uppercase bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                                  SESSION {lap.sessionIndex}
                                </span>
                                <span className="text-xs font-black font-mono text-slate-800 dark:text-slate-100">
                                  LAP #{lap.lapNumber}
                                </span>
                              </div>

                              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono">
                                {lap.timestamp}
                              </span>
                            </div>

                            {/* Large lap timing output */}
                            <div className="flex items-baseline justify-between mb-3 border-b border-dashed border-slate-100 dark:border-slate-800 pb-2">
                              <div className="text-lg font-black font-mono tracking-tight text-slate-800 dark:text-white">
                                {lap.time}
                              </div>

                              {overallBest ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                                  🏆 ALL-TIME BEST
                                </span>
                              ) : lap.isBest ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase tracking-widest">
                                  🥇 SESSION BEST
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800 uppercase tracking-wider">
                                  LAP COMPLETED
                                </span>
                              )}
                            </div>

                            {/* Sector Times nested grid */}
                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              <div className="bg-slate-50/50 dark:bg-slate-950/20 p-1.5 rounded-lg border border-slate-100/40 dark:border-slate-800/30">
                                <span className="text-[8px] font-bold block text-slate-400">S1</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200 mt-0.5 block">{lap.s1}</span>
                              </div>
                              <div className="bg-slate-50/50 dark:bg-slate-950/20 p-1.5 rounded-lg border border-slate-100/40 dark:border-slate-800/30">
                                <span className="text-[8px] font-bold block text-slate-400">S2</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200 mt-0.5 block">{lap.s2}</span>
                              </div>
                              <div className="bg-slate-50/50 dark:bg-slate-950/20 p-1.5 rounded-lg border border-slate-100/40 dark:border-slate-800/30">
                                <span className="text-[8px] font-bold block text-slate-400">S3</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200 mt-0.5 block">{lap.s3}</span>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Panel Footer */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>ACTIVE SESSION ID: S{currentSessionIndex}</span>
                <span className="font-black text-slate-500 dark:text-slate-300">FORMULA STUDENT TELEMETRY</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
