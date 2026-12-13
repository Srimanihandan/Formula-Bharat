import { 
  LayoutDashboard, 
  Activity, 
  Map, 
  TrendingUp, 
  Cpu, 
  Disc, 
  Heart, 
  Radio, 
  Bot, 
  BookOpen, 
  FileText, 
  FileSpreadsheet, 
  Wrench, 
  Users, 
  Settings,
  CloudSun,
  ShieldCheck
} from "lucide-react";
import { ActiveTab } from "../types";

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  vehicleHealth: number;
  alertsCount: number;
}

export default function Sidebar({ activeTab, onTabChange, vehicleHealth, alertsCount }: SidebarProps) {
  const menuItems = [
    { id: "Dashboard" as ActiveTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "Live Telemetry" as ActiveTab, label: "Live Telemetry", icon: Activity, badge: "LIVE" },
    { id: "Track Map" as ActiveTab, label: "Track Map", icon: Map },
    { id: "Driver Performance" as ActiveTab, label: "Driver Performance", icon: TrendingUp },
    { id: "Vehicle Health" as ActiveTab, label: "Vehicle Health", icon: Cpu, warning: vehicleHealth < 90 },
    { id: "Virtual Tuning" as ActiveTab, label: "Virtual Tuning", icon: Wrench, highlight: true },
    { id: "Tire Analytics" as ActiveTab, label: "Tire Analytics", icon: Disc },
    { id: "Driver Health" as ActiveTab, label: "Driver Health", icon: Heart },
    { id: "Radio Communication" as ActiveTab, label: "Radio Communication", icon: Radio, pulse: true },
    { id: "AI Race Engineer" as ActiveTab, label: "AI Race Engineer", icon: Bot, highlight: true },
    { id: "Learning Portal" as ActiveTab, label: "Learning Portal", icon: BookOpen },
    { id: "Rulebook Assistant" as ActiveTab, label: "Rulebook Assistant", icon: FileText },
    { id: "Reports" as ActiveTab, label: "Reports", icon: FileSpreadsheet },
    { id: "Digital Garage" as ActiveTab, label: "Digital Garage", icon: Wrench },
    { id: "Team Management" as ActiveTab, label: "Team Management", icon: Users },
    { id: "Admin Dashboard" as ActiveTab, label: "Admin Panel", icon: ShieldCheck, highlight: true },
    { id: "Settings" as ActiveTab, label: "Settings", icon: Settings },
  ];

  return (
    <aside 
      id="app-sidebar" 
      className="w-64 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-r border-slate-100 dark:border-slate-800 flex flex-col h-full overflow-y-auto shrink-0 scrollbar-thin transition-colors duration-200"
    >
      {/* Brand Logo */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center font-black text-white text-xl tracking-tighter shadow-lg shadow-indigo-100 dark:shadow-indigo-950/20">
          FB
        </div>
        <div>
          <h1 className="text-slate-800 dark:text-slate-100 font-extrabold leading-none tracking-tight">FORMULA BHARAT</h1>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold mt-1">RACING INTEL SYSTEM</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              id={`sidebar-tab-${item.id.toLowerCase().replace(/\s+/g, "-")}`}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 text-left relative group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-100 dark:shadow-blue-950/15"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
            >
              <IconComponent 
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-white" : item.highlight ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"
                }`} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="flex-1 truncate">{item.label}</span>

              {/* Status / Live Badges */}
              {item.badge && (
                <span className="text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                  {item.badge}
                </span>
              )}
              {item.warning && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              )}
              {item.pulse && !isActive && (
                <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Circuit Outline & Weather */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 mt-auto space-y-4">
        <div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest">Kari Motor Speedway</p>
          <div className="relative mt-2 h-20 w-full flex items-center justify-center bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 p-2">
            <svg viewBox="0 0 500 300" className="w-full h-full text-blue-600 dark:text-blue-400 stroke-2" fill="none" stroke="currentColor">
              {/* Scale layout to sidebar size */}
              <path 
                d="M50 180 L120 180 L220 180 L300 180 L380 170 Q420 130 390 80 L320 70 L240 80 L180 100 L150 140 L200 150 L260 130 Q290 110 250 165 L170 170 L100 150 L60 110 Q40 60 30 120 L40 160 Z" 
                className="opacity-25 text-slate-300 dark:text-slate-700"
              />
              <path 
                d="M50 180 L120 180 L220 180 L300 180 L380 170 Q420 130 390 80 L320 70 L240 80 L180 100 L150 140 L200 150 L260 130 Q290 110 250 165 L170 170 L100 150 L60 110 Q40 60 30 120 L40 160 Z" 
                strokeDasharray="10 5"
                className="animate-[dash_20s_linear_infinite]"
              />
            </svg>
          </div>
        </div>

        {/* Weather widget */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg shadow-sm">
          <CloudSun className="w-8 h-8 text-amber-500 shrink-0" />
          <div>
            <div className="text-slate-800 dark:text-slate-200 font-extrabold text-sm tracking-tight">28°C</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">Partly Cloudy</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
