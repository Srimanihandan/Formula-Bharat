import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Thermometer, Zap, X } from "lucide-react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import WelcomeHeader from "./components/WelcomeHeader";
import LapTimer from "./components/LapTimer";
import KpiMetrics from "./components/KpiMetrics";
import LiveTelemetry from "./components/LiveTelemetry";
import TrackMap from "./components/TrackMap";
import VehicleHealth from "./components/VehicleHealth";
import TireAnalytics from "./components/TireAnalytics";
import DriverHealth from "./components/DriverHealth";
import RadioComm from "./components/RadioComm";
import AiEngineer from "./components/AiEngineer";
import SpecialViews from "./components/SpecialViews";
import FooterBar from "./components/FooterBar";

import { 
  TelemetryState, 
  ChatMessage, 
  RadioMessage, 
  ActiveTab 
} from "./types";
import { 
  INITIAL_TELEMETRY, 
  simulateNextTick 
} from "./utils/telemetrySimulator";

interface PerformanceToast {
  id: string;
  title: string;
  message: string;
  type: "warning" | "error" | "info";
  timestamp: string;
  iconType: "temp" | "battery" | "general";
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("Dashboard");
  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [isSimulating, setIsSimulating] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(0.2); // normal ticker speed
  
  // Dark mode state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? saved === "true" : true; // Default to dark mode (true) as it fits the racing intel theme perfectly!
  });

  const [toasts, setToasts] = useState<PerformanceToast[]>([]);

  const lastAlertedTempRef = useRef<number>(INITIAL_TELEMETRY.motorTemp);
  const lastAlertedSoCRef = useRef<number>(INITIAL_TELEMETRY.batterySoC);

  const addToast = (
    title: string,
    message: string,
    type: "warning" | "error" | "info" = "warning",
    iconType: "temp" | "battery" | "general" = "general"
  ) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [
      ...prev,
      {
        id,
        title,
        message,
        type,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        iconType,
      },
    ]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  // Monitor telemetry thresholds and trigger Performance Warning toasts
  useEffect(() => {
    const prevTemp = lastAlertedTempRef.current;
    const currentTemp = telemetry.motorTemp;

    // Engine Temp safety thresholds:
    // Warning: > 72°C
    if (currentTemp > 72 && prevTemp <= 72) {
      addToast(
        "Performance Warning",
        `Engine temperature has exceeded safety threshold: ${currentTemp}°C. Thermal sensors monitoring high load.`,
        "warning",
        "temp"
      );
    }
    // Critical: > 80°C
    if (currentTemp > 80 && prevTemp <= 80) {
      addToast(
        "Performance Warning",
        `CRITICAL ENGINE TEMPERATURE: ${currentTemp}°C! Automatic cooling fans set to 105% max. Thermal throttle backup initiated.`,
        "error",
        "temp"
      );
    }

    lastAlertedTempRef.current = currentTemp;
  }, [telemetry.motorTemp]);

  useEffect(() => {
    const prevSoC = lastAlertedSoCRef.current;
    const currentSoC = telemetry.batterySoC;

    // Battery SoC safety thresholds:
    // Warning: < 30%
    if (currentSoC < 30 && prevSoC >= 30) {
      addToast(
        "Performance Warning",
        `Accumulator charge below 30% safety mark (Current: ${currentSoC}%). Activating conservation battery save map.`,
        "warning",
        "battery"
      );
    }
    // Critical: < 15%
    if (currentSoC < 15 && prevSoC >= 15) {
      addToast(
        "Performance Warning",
        `CRITICAL BATTERY LEVEL: ${currentSoC}% SoC! Cell discharge safety threshold breached. Returns to Pit Lane recommended.`,
        "error",
        "battery"
      );
    }

    lastAlertedSoCRef.current = currentSoC;
  }, [telemetry.batterySoC]);

  const handleTriggerOverheat = () => {
    setTelemetry((prev) => {
      const currentAlerts = prev.alerts.includes("MOTOR THERMAL WARNING") 
        ? prev.alerts 
        : [...prev.alerts, "MOTOR THERMAL WARNING"];
      return {
        ...prev,
        motorTemp: 84,
        vehicleHealth: Math.max(50, prev.vehicleHealth - 15),
        alerts: currentAlerts,
      };
    });
  };

  const handleTriggerLowBattery = () => {
    setTelemetry((prev) => {
      const currentAlerts = prev.alerts.includes("LOW BATTERY VOLTAGE")
        ? prev.alerts
        : [...prev.alerts, "LOW BATTERY VOLTAGE"];
      return {
        ...prev,
        batterySoC: 12,
        vehicleHealth: Math.max(50, prev.vehicleHealth - 20),
        alerts: currentAlerts,
      };
    });
  };

  // Sync dark mode class on html node
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  // Consolidated histories for sparklines (max 25 entries)
  const [telemetryHistory, setTelemetryHistory] = useState({
    speed: [] as number[],
    rpm: [] as number[],
    throttle: [] as number[],
    brake: [] as number[],
    battery: [] as number[],
    motorTemp: [] as number[],
  });

  // AI Race Engineer Chat states
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isPending, setIsPending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Radio Communication message logs
  const [radioMessages, setRadioMessages] = useState<RadioMessage[]>([
    {
      id: "rad-1",
      sender: "Engineer",
      avatar: "eng",
      text: "Arjun here, telemetry is live. Grid setup is optimal. Push hard in Sector 2.",
      timestamp: "11:43:10 AM",
      audioDuration: "0:08",
    },
    {
      id: "rad-2",
      sender: "Driver",
      avatar: "drv",
      text: "Copies that. Battery and brake temps look green, ready to build momentum.",
      timestamp: "11:43:25 AM",
      audioDuration: "0:12",
    },
  ]);

  // Telemetry loop ticker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating) {
      interval = setInterval(() => {
        setTelemetry((prev) => {
          const next = simulateNextTick(prev, simulationSpeed);
          
          // Update histories in one consolidated setter
          setTelemetryHistory((h) => ({
            speed: [...h.speed, next.speed].slice(-25),
            rpm: [...h.rpm, next.rpm].slice(-25),
            throttle: [...h.throttle, next.throttle].slice(-25),
            brake: [...h.brake, next.brakePressure].slice(-25),
            battery: [...h.battery, next.batteryVoltage].slice(-25),
            motorTemp: [...h.motorTemp, next.motorTemp].slice(-25),
          }));

          return next;
        });
      }, 150); // fast interval updates
    }
    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed]);

  // Toggle play/pause simulation
  const handleToggleSimulation = () => {
    setIsSimulating((prev) => !prev);
  };

  const handleResetSimulation = () => {
    setIsResetting(true);
    setTelemetry(INITIAL_TELEMETRY);
    setTelemetryHistory({
      speed: [],
      rpm: [],
      throttle: [],
      brake: [],
      battery: [],
      motorTemp: [],
    });

    addToast(
      "Telemetry Reset",
      "Processor re-initialized. Real-time telemetry databases flushed and restarted.",
      "info",
      "general"
    );

    setTimeout(() => {
      setIsResetting(false);
    }, 1500);
  };

  const handleClearAlerts = () => {
    setTelemetry((prev) => ({ ...prev, alerts: [] }));
  };

  // Handle sending message to AI Race Engineer
  const handleSendAiMessage = async (messageText: string) => {
    if (!messageText.trim()) return;

    // 1. Create user message entry
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setIsPending(true);
    setChatError(null);

    try {
      // Send API post request to Express backend
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: messageText,
          history: chatHistory,
          telemetry: telemetry,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to contact Gemini API");
      }

      const data = await response.json();

      // 2. Create assistant reply entry
      const aiMsg: ChatMessage = {
        id: `chat-${Date.now() + 1}`,
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      };

      setChatHistory((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error("AI Engineer Communication Error:", err);
      setChatError(err.message || "An error occurred while talking to the AI Race Engineer.");
    } finally {
      setIsPending(false);
    }
  };

  // Handle manual radio message transmitting
  const handleSendRadioMessage = (text: string) => {
    const userRadio: RadioMessage = {
      id: `rad-${Date.now()}`,
      sender: "Team Lead",
      avatar: "tl",
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setRadioMessages((prev) => [...prev, userRadio]);

    // Simulate reactive voice reply from Driver after a tiny delay
    setTimeout(() => {
      const driverReplies = [
        "Copies that Arjun. Focus remains on Sector 2 exit.",
        "Roger. Reducing brake pressure slightly for the hairpin at Turn 13.",
        "Understood. Tractive loop remains stable. No faults detected.",
        "Aero downforce feels strong in the fast sweeps, copies."
      ];
      const randomReply = driverReplies[Math.floor(Math.random() * driverReplies.length)];

      const driverRadio: RadioMessage = {
        id: `rad-${Date.now() + 1}`,
        sender: "Driver",
        avatar: "drv",
        text: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        audioDuration: "0:06",
      };

      setRadioMessages((prev) => [...prev, driverRadio]);
    }, 2000);
  };

  return (
    <div 
      id="app-root-container" 
      className="flex h-full w-full overflow-hidden bg-slate-50 dark:bg-slate-950 overscroll-none overscroll-y-none"
    >
      {/* 1. Left Sidebar Navigation Panel */}
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        vehicleHealth={telemetry.vehicleHealth}
        alertsCount={telemetry.alerts.length}
      />

      {/* 2. Main content container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header Controls bar */}
        <TopBar 
          alertsCount={telemetry.alerts.length}
          isSimulating={isSimulating}
          onToggleSimulation={handleToggleSimulation}
          simulationSpeed={simulationSpeed}
          onSpeedChange={setSimulationSpeed}
          onClearAlerts={handleClearAlerts}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onTriggerOverheat={handleTriggerOverheat}
          onTriggerLowBattery={handleTriggerLowBattery}
          onResetSimulation={handleResetSimulation}
          isResetting={isResetting}
        />

        {/* Scrollable Dashboard view body */}
        <main 
          id="main-scroller" 
          className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto bg-slate-50 dark:bg-slate-950"
        >
          {activeTab === "Dashboard" ? (
            <motion.div
              key="Dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="space-y-6"
            >
              {/* Welcome banner info */}
              <WelcomeHeader />

              {/* Interactive lap-by-lap timing stopwatch and session stats */}
              <LapTimer telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />

              {/* Row of fast high-contrast KPI cards */}
              <KpiMetrics telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />

              {/* Bento Grid layout of dynamic diagnostic widgets */}
              <div 
                id="dashboard-bento-grid" 
                className="grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                {/* Columns representing bento placement */}
                {/* Column 1: Live Telemetry sparkline feed (Left column) */}
                <div className="col-span-1 lg:col-span-4 flex flex-col">
                  <LiveTelemetry
                    speedHistory={telemetryHistory.speed}
                    rpmHistory={telemetryHistory.rpm}
                    throttleHistory={telemetryHistory.throttle}
                    brakeHistory={telemetryHistory.brake}
                    batteryHistory={telemetryHistory.battery}
                    motorTempHistory={telemetryHistory.motorTemp}
                    currentSpeed={telemetry.speed}
                    currentRpm={telemetry.rpm}
                    currentThrottle={telemetry.throttle}
                    currentBrake={telemetry.brakePressure}
                    currentBattery={telemetry.batteryVoltage}
                    currentMotorTemp={telemetry.motorTemp}
                    isSimulating={isSimulating}
                    isResetting={isResetting}
                  />
                </div>

                {/* Column 2: Track Map interactive dashboard (Middle column) */}
                <div className="col-span-1 lg:col-span-4 flex flex-col">
                  <TrackMap telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
                </div>

                {/* Column 3: Vehicle Health Diagnostics wireframe (Right column) */}
                <div className="col-span-1 lg:col-span-4 flex flex-col">
                  <VehicleHealth telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
                </div>

                {/* Row 2: Tire diagnostics, Driver vits, Radio logs, AI assistant chatbot */}
                <div className="col-span-1 lg:col-span-3 flex flex-col">
                  <TireAnalytics telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
                </div>

                <div className="col-span-1 lg:col-span-3 flex flex-col">
                  <DriverHealth telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
                </div>

                <div className="col-span-1 lg:col-span-3 flex flex-col">
                  <RadioComm 
                    radioMessages={radioMessages}
                    onSendMessage={handleSendRadioMessage}
                  />
                </div>

                <div className="col-span-1 lg:col-span-3 flex flex-col">
                  <AiEngineer
                    telemetry={telemetry}
                    chatHistory={chatHistory}
                    onSendMessage={handleSendAiMessage}
                    isPending={isPending}
                    error={chatError}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            /* Special detail views when other navigation tabs are clicked */
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <SpecialViews 
                activeTab={activeTab} 
                telemetry={telemetry} 
                chatHistory={chatHistory}
                onSendMessage={handleSendAiMessage}
                isPending={isPending}
                chatError={chatError}
                isSimulating={isSimulating}
                isResetting={isResetting}
              />
            </motion.div>
          )}
        </main>

        {/* Footer Session status panel */}
        <FooterBar telemetry={telemetry} />
      </div>

      {/* Performance Toast Notifications System */}
      <div className="fixed bottom-20 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, y: -20, transition: { duration: 0.2 } }}
              className="pointer-events-auto bg-slate-900/95 dark:bg-slate-950/95 border border-rose-500/40 dark:border-rose-500/30 text-white rounded-xl p-4 shadow-2xl flex gap-3 overflow-hidden relative"
            >
              {/* Progress bar effect at the bottom of the toast */}
              <motion.div
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 6, ease: "linear" }}
                className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-rose-500 to-amber-500"
              />

              {/* Icon based on warning type */}
              <div className="shrink-0">
                {toast.iconType === "temp" ? (
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                    <Thermometer className="w-5 h-5 animate-pulse" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                    <Zap className="w-5 h-5" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-400">
                    {toast.title}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono font-bold">
                    {toast.timestamp}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200 mt-1 leading-relaxed text-left">
                  {toast.message}
                </p>
              </div>

              {/* Dismiss Button */}
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-400 hover:text-white shrink-0 self-start p-1 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
