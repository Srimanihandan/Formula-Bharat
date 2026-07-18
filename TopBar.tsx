import { useState, useEffect } from "react";
import { 
  Search, 
  Bell, 
  MessageSquare, 
  Maximize2, 
  ChevronDown,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sun,
  Moon
} from "lucide-react";

interface TopBarProps {
  alertsCount: number;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  simulationSpeed: number;
  onSpeedChange: (speed: number) => void;
  onClearAlerts: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onTriggerOverheat?: () => void;
  onTriggerLowBattery?: () => void;
  onResetSimulation?: () => void;
  isResetting?: boolean;
}

export default function TopBar({ 
  alertsCount, 
  isSimulating, 
  onToggleSimulation, 
  simulationSpeed, 
  onSpeedChange,
  onClearAlerts,
  darkMode,
  onToggleDarkMode,
  onTriggerOverheat,
  onTriggerLowBattery,
  onResetSimulation,
  isResetting
}: TopBarProps) {
  const [sessionTime, setSessionTime] = useState("00:25:43");
  const [seconds, setSeconds] = useState(1543); // 25 minutes 43 seconds in seconds
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  // Tick the session clock
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1;
          const hrs = Math.floor(next / 3600);
          const mins = Math.floor((next % 3600) / 60);
          const secs = next % 60;
          setSessionTime(
            `${hrs > 0 ? String(hrs).padStart(2, "0") + ":" : ""}${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
          );
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSimulating]);

  const handleFullscreenToggle = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <header 
      id="app-topbar" 
      className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 h-16 flex items-center justify-between px-6 shrink-0 relative z-20 transition-colors duration-200"
    >
      {/* Search & Logo Section */}
      <div className="flex items-center gap-6 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search telemetry tags, rulebook chapters, team notes..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full py-1.5 pl-10 pr-4 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all duration-200"
          />
        </div>
      </div>

      {/* Control Actions (Sim controller, Session Status, Profile) */}
      <div className="flex items-center gap-4">
        {/* Simulator controls */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1 mr-2 text-[11px]">
          <button
            onClick={onToggleSimulation}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold transition-all ${
              isSimulating 
                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/45" 
                : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/45"
            }`}
          >
            {isSimulating ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
            {isSimulating ? "PAUSE SIM" : "RUN SIM"}
          </button>

          <button
            onClick={onResetSimulation}
            disabled={isResetting}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold transition-all bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-55`}
            title="Flush telemetry caches and reset simulator state"
          >
            <RotateCcw className={`w-3 h-3 ${isResetting ? "animate-spin" : ""}`} />
            RESET SIM
          </button>
          
          <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1" />
          
          <span className="text-slate-400 dark:text-slate-500 px-1 font-bold">Speed:</span>
          <select
            value={simulationSpeed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 outline-none rounded px-1.5 py-0.5 font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px]"
          >
            <option value="0.05">0.25x</option>
            <option value="0.1">0.5x</option>
            <option value="0.2">1.0x (Normal)</option>
            <option value="0.4">2.0x</option>
            <option value="1.0">5.0x (Fast)</option>
          </select>

          <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1" />

          <span className="text-slate-400 dark:text-slate-500 px-1 font-bold">Stress:</span>
          <div className="flex gap-1">
            <button
              onClick={onTriggerOverheat}
              className="px-2 py-0.5 font-bold rounded bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-750 text-white text-[10px] transition-all cursor-pointer shadow-sm font-sans"
              title="Spike engine temperature to trigger performance warning"
            >
              Overheat
            </button>
            <button
              onClick={onTriggerLowBattery}
              className="px-2 py-0.5 font-bold rounded bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-750 text-white text-[10px] transition-all cursor-pointer shadow-sm font-sans"
              title="Drain battery SoC to trigger performance warning"
            >
              Low Batt
            </button>
          </div>
        </div>

        {/* Live Session Status */}
        <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-400 shadow-inner">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600 dark:bg-rose-500 animate-ping shrink-0" />
          <span>LIVE SESSION</span>
          <span className="text-rose-800 dark:text-rose-300 font-mono ml-2 tracking-widest">{sessionTime}</span>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          {/* Theme Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Notifications button */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all relative"
            >
              <Bell className="w-4 h-4" />
              {alertsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                  {alertsCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotificationDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl p-4 z-50 text-xs text-slate-700 dark:text-slate-200">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700 mb-2 font-bold text-slate-800 dark:text-slate-100">
                  <span>ACTIVE WARNINGS ({alertsCount})</span>
                  {alertsCount > 0 && (
                    <button onClick={onClearAlerts} className="text-rose-600 dark:text-rose-400 text-[10px] hover:underline font-bold">
                      Dismiss All
                    </button>
                  )}
                </div>
                {alertsCount === 0 ? (
                  <p className="text-slate-400 dark:text-slate-500 text-center py-4">All systems operating within parameters.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    <div className="p-2 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50 text-rose-700 dark:text-rose-300">
                      <p className="font-bold uppercase text-[10px]">Tractive System</p>
                      <p className="mt-0.5 font-medium">Motor temp warning detected. Throttle backing advised.</p>
                    </div>
                    <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50 text-amber-700 dark:text-amber-300">
                      <p className="font-bold uppercase text-[10px]">Tire Dynamics</p>
                      <p className="mt-0.5 font-medium">Front Left tire temperature exceeding optimal range (102°C).</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sound enable button */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-all"
            title={soundEnabled ? "Mute interface sounds" : "Enable interface sounds"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
          </button>

          {/* Chat Icon */}
          <button className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-lg text-slate-400 hover:text-slate-850 dark:hover:text-slate-200 transition-all">
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={handleFullscreenToggle}
            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-lg text-slate-400 hover:text-slate-850 dark:hover:text-slate-200 transition-all"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Divider */}
        <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* User Card */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-emerald-500 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 text-xs overflow-hidden">
            {/* Generate profile placeholder */}
            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-850">
              <path d="M50 45 C58 45 64 39 64 31 C64 23 58 17 50 17 C42 17 36 23 36 31 C36 39 42 45 50 45 Z M50 53 C34 53 18 61 18 73 L18 83 L82 83 L82 73 C82 61 66 53 50 53 Z" fill="currentColor"/>
            </svg>
          </div>
          <div className="text-left hidden lg:block leading-none">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Arjun R.</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-400 font-bold mt-0.5">Team Lead</div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
        </div>
      </div>
    </header>
  );
}
