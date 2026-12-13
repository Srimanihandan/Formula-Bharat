import { useState } from "react";
import { 
  FileText, 
  Settings as SettingsIcon, 
  TrendingUp, 
  Activity, 
  Map, 
  Wrench, 
  Users, 
  Download, 
  BookOpen, 
  Check, 
  Sparkles, 
  AlertTriangle,
  Flame,
  Info,
  Bot
} from "lucide-react";
import { ActiveTab, TelemetryState, ChatMessage } from "../types";
import AdminDashboard from "./AdminDashboard";
import RulebookAssistant from "./RulebookAssistant";
import DigitalGarageView from "./DigitalGarageView";
import TeamManagementView from "./TeamManagementView";
import DriverPerformanceView from "./DriverPerformanceView";
import VehicleHealthView from "./VehicleHealthView";
import LiveTelemetryView from "./LiveTelemetryView";
import ReportsView from "./ReportsView";
import TireAnalyticsView from "./TireAnalyticsView";
import DriverHealth from "./DriverHealth";
import TrackMap from "./TrackMap";
import AiEngineer from "./AiEngineer";
import VirtualTuningDashboard from "./VirtualTuningDashboard";

interface SpecialViewsProps {
  activeTab: ActiveTab;
  telemetry: TelemetryState;
  chatHistory?: ChatMessage[];
  onSendMessage?: (message: string) => void;
  isPending?: boolean;
  chatError?: string | null;
  isSimulating?: boolean;
  isResetting?: boolean;
}

export default function SpecialViews({ 
  activeTab, 
  telemetry,
  chatHistory,
  onSendMessage,
  isPending,
  chatError,
  isSimulating,
  isResetting
}: SpecialViewsProps) {
  // Render based on selected tab
  switch (activeTab) {
    case "Learning Portal":
      return (
        <div className="space-y-6 text-left">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Learning Portal & EV Academy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Formula Student engineering standards, EV safety loops, and aerodynamics guides.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
              <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">EV DESIGN</span>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">HV Accumulator Powertrain</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Study rules on tractive system isolation, accumulator cell arrangements (lithium pouch cells), container composite fireproof walls, and BMS design.</p>
              <button className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">Read Modules &rarr;</button>
            </div>
            
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
              <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">AERODYNAMICS</span>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Chassis Lift & Downforce</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Explore Formula Student wing setups (front multi-element, DRS rear configurations, undertray diffusers) to balance lift and drag vectors on tight hairpins.</p>
              <button className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">View CAD Studies &rarr;</button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
              <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40">SAFETY FIRST</span>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Safety Loop & Shutdown Loop</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Master the schematic loop requirements: IMD (Insulation Monitoring Device), AMS (Accumulator Monitoring System), BSPD (Brake System Plausibility Device).</p>
              <button className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">Open Schematics &rarr;</button>
            </div>
          </div>
        </div>
      );

    case "Rulebook Assistant":
      return <RulebookAssistant />;

    case "Reports":
      return <ReportsView />;

    case "Digital Garage":
      return <DigitalGarageView />;

    case "Team Management":
      return <TeamManagementView telemetry={telemetry} />;

    case "Driver Performance":
      return <DriverPerformanceView telemetry={telemetry} />;

    case "Vehicle Health":
      return <VehicleHealthView telemetry={telemetry} />;

    case "Live Telemetry":
      return <LiveTelemetryView telemetry={telemetry} />;

    case "Tire Analytics":
      return <TireAnalyticsView telemetry={telemetry} />;

    case "Driver Health":
      return (
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-3 mb-2 text-left">
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600 animate-pulse" /> Live Driver Biomonitor
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Expanded real-time driver biometric stream monitoring.</p>
          </div>
          <div className="max-w-4xl mx-auto h-[450px]">
            <DriverHealth telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
          </div>
        </div>
      );

    case "Track Map":
      return (
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-3 mb-2 text-left">
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <Map className="w-5 h-5 text-indigo-600 animate-pulse" /> Live GPS Track Position
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Real-time coordinates of the E07 EV racer on Kari Motor Speedway.</p>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-xl p-6 shadow-sm max-w-4xl mx-auto min-h-[400px]">
            <TrackMap telemetry={telemetry} isSimulating={isSimulating} isResetting={isResetting} />
          </div>
        </div>
      );

    case "Settings":
      return (
        <div className="space-y-6 text-left">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Telemetry Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure client stream rendering rates, warning threshold caps, and Gemini AI credentials.</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 space-y-6 max-w-2xl shadow-sm">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Telemetry Update Rate</label>
              <select className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-blue-500 transition-all shadow-inner">
                <option>Real-Time Broadcast (50ms interval)</option>
                <option>Optimal Monitor (100ms interval)</option>
                <option>Safe Buffer (500ms interval)</option>
                <option>Power Save Mode (1000ms interval)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Motor Thermal Cutoff Trigger</label>
              <input 
                type="text" 
                defaultValue="85°C" 
                className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-blue-500 transition-all font-mono shadow-inner"
              />
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">BMS loop fires hard shutdown if accumulator cells or motor cores exceed this cap.</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">AI Integration Model</label>
              <select className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-blue-500 transition-all shadow-inner">
                <option>gemini-3.5-flash (Highest speed/latency balance)</option>
                <option>gemini-3.1-pro-preview (Deep rulebook analytical calculations)</option>
              </select>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">The AI Race Engineer will use the selected model on the server to answer queries.</span>
            </div>

            <div className="flex justify-end pt-3">
              <button className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-all shadow">
                Save Diagnostics Profile
              </button>
            </div>
          </div>
        </div>
      );

    case "Admin Dashboard":
      return <AdminDashboard telemetry={telemetry} />;

    case "Virtual Tuning":
      return <VirtualTuningDashboard telemetry={telemetry} />;

    case "AI Race Engineer":
      return (
        <div className="space-y-4 h-[calc(100vh-140px)] flex flex-col text-left">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-1 shrink-0">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" /> AI Race Engineer Desk
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time telemetry diagnostics, regulatory verification, and track intelligence.</p>
          </div>
          <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden p-1">
            <AiEngineer
              telemetry={telemetry}
              chatHistory={chatHistory || []}
              onSendMessage={onSendMessage || (() => {})}
              isPending={isPending || false}
              error={chatError || null}
            />
          </div>
        </div>
      );

    default:
      return (
        <div className="space-y-4 text-left">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-2">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Standalone {activeTab} Deck
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Expanded high-fidelity visualization console.</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center min-h-[300px] text-center shadow-sm">
            <Info className="w-10 h-10 text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-xs text-slate-600 dark:text-slate-400 font-bold max-w-md">
              Please go back to the <span className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline" onClick={() => {}}>Dashboard</span> layout to see all interactive panels integrated together in a unified real-time bento grid system!
            </p>
          </div>
        </div>
      );
  }
}
