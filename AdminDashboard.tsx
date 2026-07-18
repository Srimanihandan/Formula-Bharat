import React, { useState, useEffect } from "react";
import { 
  Lock, 
  UserPlus, 
  LogIn, 
  Database, 
  Terminal, 
  Settings as SettingsIcon, 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  Send, 
  RefreshCw, 
  LogOut,
  Plus,
  ShieldCheck,
  FileCode,
  Trash2,
  Eye,
  Table,
  Zap,
  Gauge,
  Activity,
  TrendingUp,
  LayoutGrid
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { TelemetryState } from "../types";

interface AdminDashboardProps {
  telemetry: TelemetryState;
}

interface UserDocument {
  _id: string;
  username: string;
  role: string;
  createdAt: string;
}

interface LogDocument {
  _id: string;
  type: string;
  message: string;
  timestamp: string;
  telemetrySnapshot?: TelemetryState | null;
}

interface AlertThresholds {
  motorTempMax: number;
  batteryMinVoltage: number;
  tireWearLimit: number;
}

interface SystemSettings {
  motorCutoff: string;
  updateRate: string;
  updatedAt?: string;
  alertThresholds?: AlertThresholds;
}

export default function AdminDashboard({ telemetry }: AdminDashboardProps) {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [token, setToken] = useState<string>("");
  const [currentUser, setCurrentUser] = useState<{ username: string; role: string } | null>(null);
  
  // Login / Register Form State
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [formSuccess, setFormSuccess] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Authenticated Panel Active Sub-Tab
  const [activeSubTab, setActiveSubTab] = useState<"explorer" | "settings" | "members">("explorer");

  // Database Data States
  const [usersList, setUsersList] = useState<UserDocument[]>([]);
  const [logsList, setLogsList] = useState<LogDocument[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<"users" | "telemetry_history">("telemetry_history");
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    motorCutoff: "85°C",
    updateRate: "Optimal Monitor (100ms interval)",
    alertThresholds: {
      motorTempMax: 85,
      batteryMinVoltage: 320,
      tireWearLimit: 50
    }
  });

  // Log Creator form state
  const [logType, setLogType] = useState<string>("INFO");
  const [logMessage, setLogMessage] = useState<string>("Manual state verification passed. System fully nominal.");

  // Create Operator Form State
  const [newOpUsername, setNewOpUsername] = useState<string>("");
  const [newOpPassword, setNewOpPassword] = useState<string>("");
  const [newOpRole, setNewOpRole] = useState<string>("telemetry analyst");
  const [newOpError, setNewOpError] = useState<string>("");
  const [newOpSuccess, setNewOpSuccess] = useState<string>("");

  // View Mode for Collection Explorer ("visual" or "json")
  const [viewMode, setViewMode] = useState<"visual" | "json">("visual");

  // Seed 10 consecutive racing telemetry snapshots for visual graphing
  const handleSeedSimulatedRun = async () => {
    setIsLoading(true);
    try {
      const types = ["INFO", "INFO", "WARNING", "INFO", "DIAGNOSTIC", "INFO", "WARNING", "CRITICAL", "INFO", "DIAGNOSTIC"];
      const messages = [
        "Warmup session started. Monitoring tire grip levels.",
        "Power unit nominal. Speeding up on Sector 1 straightaway.",
        "Motor thermal rise detected. Reached 82°C core temp.",
        "DRS enabled. Staging fast lap attempt 1.",
        "Tire carcass thermal sweep completed.",
        "Chassis load nominal. Dynamic lateral Gs recorded.",
        "Minor battery cell voltage sag on hard acceleration.",
        "CRITICAL WARNING: Slight brake core pressure fade. Cool-down lap requested.",
        "Brake pressure stabilized. Tractive loops balanced.",
        "Simulated track session snapshot series successfully stored."
      ];

      for (let i = 0; i < 10; i++) {
        const lap = i + 1;
        const speed = Math.floor(190 + Math.sin(i * 1.2) * 45);
        const rpm = Math.floor(8200 + Math.sin(i * 1.2) * 2800);
        const batterySoC = Math.max(12, 100 - i * 7);
        const motorTemp = Math.floor(68 + i * 2.8);
        const tireWear = Math.floor(4 + i * 4.2);
        const gForceX = parseFloat((Math.sin(i * 1.5) * 1.3).toFixed(2));
        const gForceY = parseFloat((Math.cos(i * 1.5) * 1.6).toFixed(2));

        const simulatedSnapshot: TelemetryState = {
          lap,
          totalLaps: 20,
          speed,
          rpm,
          throttle: Math.floor(70 + Math.random() * 30),
          brakePressure: Math.floor(5 + Math.random() * 75),
          batteryVoltage: Math.floor(338 - i * 3.5),
          batterySoC,
          motorTemp,
          sector: (i % 3) + 1,
          s1Time: "24.5s",
          s2Time: "31.2s",
          s3Time: "28.9s",
          bestLapTime: "1:24.620",
          lastLapTime: `1:${(24 + i).toString().padStart(2, '0')}.120`,
          pos: 2,
          totalCompetitors: 8,
          tireFLTemp: motorTemp - 5,
          tireFRTemp: motorTemp - 3,
          tireRLTemp: motorTemp - 8,
          tireRRTemp: motorTemp - 6,
          tireFLPressure: 28,
          tireFRPressure: 28,
          tireRLPressure: 26,
          tireRRPressure: 26,
          tireWear,
          estimatedLaps: 15 - i,
          gripLevel: i > 7 ? "Low" : i > 4 ? "Medium" : "High",
          heartRate: 135 + i * 2,
          spo2: 98,
          stressLevel: i > 6 ? "High" : "Medium",
          gForceX,
          gForceY,
          vehicleHealth: Math.max(65, 99 - i * 3),
          isLive: false,
          alerts: [],
          trackPercentage: Math.floor((i / 10) * 100)
        };

        await fetch("/api/admin/logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: types[i],
            message: messages[i],
            telemetrySnapshot: simulatedSnapshot
          })
        });
      }

      fetchDatabaseData();
      alert("Success: Seeding complete! 10 continuous lap records with active telemetry snapshots stored in MongoDB.");
    } catch (err) {
      console.error("Seeding error:", err);
      alert("Failed to seed simulated logs.");
    } finally {
      setIsLoading(false);
    }
  };

  // Capture current live telemetry run snapshot & store in database
  const handleStoreLiveTelemetry = async () => {
    try {
      const res = await fetch("/api/admin/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "INFO",
          message: `Live telemetry snapshot captured by Operator @${currentUser?.username || "admin"} during active lap ${telemetry.lap}.`,
          telemetrySnapshot: telemetry
        })
      });
      if (res.ok) {
        fetchDatabaseData();
        alert("Live Telemetry Snapshot captured & successfully stored in MongoDB 'telemetry_history' collection!");
      } else {
        alert("Failed to store live telemetry snapshot.");
      }
    } catch (err) {
      console.error("Store telemetry error:", err);
      alert("Error saving live telemetry snapshot.");
    }
  };

  // Check LocalStorage for existing session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("fb_admin_token");
    const savedUser = localStorage.getItem("fb_admin_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch admin database records
  const fetchDatabaseData = async () => {
    try {
      // 1. Fetch Logs
      const logsRes = await fetch("/api/admin/logs");
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogsList(logsData);
      }

      // 2. Fetch Settings
      const settingsRes = await fetch("/api/admin/settings");
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSystemSettings({
          motorCutoff: settingsData.motorCutoff || "85°C",
          updateRate: settingsData.updateRate || "Optimal Monitor (100ms interval)",
          alertThresholds: settingsData.alertThresholds || {
            motorTempMax: 85,
            batteryMinVoltage: 320,
            tireWearLimit: 50
          }
        });
      }

      // 3. Fetch Users
      const usersRes = await fetch("/api/admin/users");
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData);
      }
    } catch (err) {
      console.error("Error fetching db data:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDatabaseData();
    }
  }, [isAuthenticated]);

  // Handle Login Request
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    if (!username.trim() || !password.trim()) {
      setFormError("All credentials are required.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      localStorage.setItem("fb_admin_token", data.token);
      localStorage.setItem("fb_admin_user", JSON.stringify(data.user));
      
      setToken(data.token);
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      setFormSuccess("Successfully authenticated!");
      
      // Clear credentials form
      setUsername("");
      setPassword("");
    } catch (err: any) {
      setFormError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Register Request
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    if (!username.trim() || !password.trim()) {
      setFormError("Username and password are required.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      setFormSuccess("Account registered! You can now sign in using the Log In tab.");
      setAuthMode("login");
      setPassword("");
    } catch (err: any) {
      setFormError(err.message || "Failed to register.");
    } finally {
      setIsLoading(false);
    }
  };

  // Log Out Handler
  const handleLogout = () => {
    localStorage.removeItem("fb_admin_token");
    localStorage.removeItem("fb_admin_user");
    setToken("");
    setCurrentUser(null);
    setIsAuthenticated(false);
    setFormSuccess("");
    setFormError("");
  };

  // Update Settings in Database
  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(systemSettings)
      });
      if (res.ok) {
        alert("System parameters successfully written to MongoDB collection 'settings'.");
        fetchDatabaseData();
      }
    } catch (err) {
      console.error("Settings save error:", err);
    }
  };

  // Insert custom telemetry log Document
  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logMessage.trim()) return;

    try {
      const res = await fetch("/api/admin/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: logType, message: logMessage })
      });
      if (res.ok) {
        setLogMessage("");
        fetchDatabaseData();
      }
    } catch (err) {
      console.error("Failed to append document:", err);
    }
  };

  // Delete team operator account
  const handleDeleteUser = async (id: string) => {
    if (currentUser?.username !== "admin" && currentUser?.role !== "admin") {
      alert("Unauthorized: Only Admins can delete operators.");
      return;
    }
    const targetUser = usersList.find(u => u._id === id);
    if (targetUser?.username === "admin") {
      alert("Access Denied: Seed admin account cannot be deleted.");
      return;
    }
    if (targetUser?.username === currentUser?.username) {
      alert("Access Denied: You cannot delete your own logged-in session account.");
      return;
    }

    if (confirm(`Are you sure you want to permanently delete team operator @${targetUser?.username}?`)) {
      try {
        const res = await fetch(`/api/admin/users/${id}`, {
          method: "DELETE"
        });
        const data = await res.json();
        if (res.ok) {
          fetchDatabaseData();
        } else {
          alert(data.error || "Failed to delete operator.");
        }
      } catch (err) {
        console.error("User deletion error:", err);
      }
    }
  };

  // Delete log document
  const handleDeleteLog = async (id: string) => {
    if (confirm("Delete this telemetry history record?")) {
      try {
        const res = await fetch(`/api/admin/logs/${id}`, {
          method: "DELETE"
        });
        if (res.ok) {
          fetchDatabaseData();
        }
      } catch (err) {
        console.error("Log deletion error:", err);
      }
    }
  };

  // Register a new operator from active members sub-tab
  const handleAddNewOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewOpError("");
    setNewOpSuccess("");
    if (!newOpUsername.trim() || !newOpPassword.trim()) {
      setNewOpError("Username and password are required.");
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newOpUsername,
          password: newOpPassword,
          role: newOpRole
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add operator account.");
      }
      setNewOpSuccess(`Successfully registered @${newOpUsername} as '${newOpRole}'!`);
      setNewOpUsername("");
      setNewOpPassword("");
      fetchDatabaseData();
    } catch (err: any) {
      setNewOpError(err.message || "Failed to register operator.");
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" /> Admin Command Dashboard
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Securely manage racing telemetry thresholds, registered operators, and inspect live MongoDB collections.
          </p>
        </div>
        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-slate-800">Operator: @{currentUser?.username}</p>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Level: {currentUser?.role}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        )}
      </div>

      {!isAuthenticated ? (
        /* LOCK SCREEN WITH AUTH FORM */
        <div className="max-w-md mx-auto my-8 bg-white border border-slate-100 rounded-2xl shadow-xl shadow-slate-100 overflow-hidden">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 text-white text-center space-y-2">
            <div className="w-12 h-12 bg-white/15 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-extrabold text-lg">Racing Intelligence Gateway</h3>
            <p className="text-xs text-indigo-100 font-medium">Authentication required. Secure telemetry deck.</p>
          </div>

          <div className="p-6 space-y-6">
            {/* Tab selection */}
            <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-100">
              <button 
                onClick={() => { setAuthMode("login"); setFormError(""); setFormSuccess(""); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-bold transition-all ${
                  authMode === "login" 
                    ? "bg-white text-slate-800 shadow-sm border border-slate-100" 
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" /> Log In
              </button>
              <button 
                onClick={() => { setAuthMode("register"); setFormError(""); setFormSuccess(""); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-bold transition-all ${
                  authMode === "register" 
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-100" 
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> Register Member
              </button>
            </div>

            {/* Error & Success Messages */}
            {formError && (
              <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg flex items-start gap-2.5 text-rose-700 text-xs leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg flex items-start gap-2.5 text-emerald-700 text-xs leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{formSuccess}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Username</label>
                <input 
                  type="text"
                  placeholder="e.g. neha_s"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg py-2.5 px-3.5 w-full outline-none focus:border-indigo-500 transition-all shadow-inner"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Password</label>
                <input 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg py-2.5 px-3.5 w-full outline-none focus:border-indigo-500 transition-all shadow-inner"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-xs py-3 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : authMode === "login" ? (
                  <>Sign In to Pitwall</>
                ) : (
                  <>Register Authorized Operator</>
                )}
              </button>
            </form>

            {/* Hint */}
            <div className="pt-2 text-center border-t border-slate-100 text-[11px] text-slate-400">
              <span className="font-bold text-slate-500">Seed Account Available:</span>
              <p className="mt-0.5 font-mono">username: <span className="text-indigo-600 font-semibold">admin</span> / password: <span className="text-indigo-600 font-semibold">admin123</span></p>
            </div>
          </div>
        </div>
      ) : (
        /* AUTHENTICATED PANEL */
        <div className="space-y-6">
          {/* Sub tabs */}
          <div className="flex border-b border-slate-200 gap-6">
            <button
              onClick={() => setActiveSubTab("explorer")}
              className={`pb-3 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
                activeSubTab === "explorer"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-700"
              }`}
            >
              <Database className="w-4 h-4" /> MongoDB Collection Explorer
            </button>
            <button
              onClick={() => setActiveSubTab("settings")}
              className={`pb-3 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
                activeSubTab === "settings"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-700"
              }`}
            >
              <SettingsIcon className="w-4 h-4" /> Telemetry parameters
            </button>
            <button
              onClick={() => setActiveSubTab("members")}
              className={`pb-3 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
                activeSubTab === "members"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-700"
              }`}
            >
              <Users className="w-4 h-4" /> Registered Operators
            </button>
          </div>

          {/* Tab Views */}
          {activeSubTab === "explorer" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Collection selector left sidebar */}
              <div className="lg:col-span-3 space-y-3">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Collections</h3>
                <div className="space-y-1">
                  <button 
                    onClick={() => setSelectedCollection("telemetry_history")}
                    className={`w-full flex items-center justify-between text-xs font-bold p-3 rounded-lg border transition-all text-left ${
                      selectedCollection === "telemetry_history"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Terminal className="w-4 h-4" /> telemetry_history
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded text-[10px] border border-slate-100 font-mono text-slate-400">
                      {logsList.length}
                    </span>
                  </button>

                  <button 
                    onClick={() => setSelectedCollection("users")}
                    className={`w-full flex items-center justify-between text-xs font-bold p-3 rounded-lg border transition-all text-left ${
                      selectedCollection === "users"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" /> users
                    </span>
                    <span className="bg-white px-2 py-0.5 rounded text-[10px] border border-slate-100 font-mono text-slate-400">
                      {usersList.length}
                    </span>
                  </button>
                </div>

                {/* DB Info block */}
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
                    <Database className="w-3.5 h-3.5 text-emerald-600" /> Database Status
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-1">
                    <p className="flex justify-between"><span>Database:</span> <span className="font-mono text-slate-700 font-bold">mongodb_local</span></p>
                    <p className="flex justify-between"><span>Connection:</span> <span className="text-emerald-600 font-bold">ONLINE</span></p>
                    <p className="flex justify-between"><span>Engine:</span> <span className="text-indigo-600 font-bold">MockMongo Core v3.2</span></p>
                  </div>
                </div>
              </div>

              {/* Document Console viewport */}
              <div className="lg:col-span-9 space-y-5">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-indigo-500" /> Collection: <span className="text-indigo-600 font-mono font-bold">db.collection("{selectedCollection}")</span>
                  </h3>
                  
                  {/* Visual vs JSON View Mode Toggle */}
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-100 p-0.5 rounded-lg border border-slate-200 flex text-[10px]">
                      <button
                        onClick={() => setViewMode("visual")}
                        className={`px-3 py-1.5 rounded-md font-extrabold flex items-center gap-1.5 transition-all ${
                          viewMode === "visual"
                            ? "bg-white text-indigo-700 shadow-sm"
                            : "text-slate-400 hover:text-slate-700"
                        }`}
                      >
                        <Activity className="w-3 h-3" /> Visual Insights
                      </button>
                      <button
                        onClick={() => setViewMode("json")}
                        className={`px-3 py-1.5 rounded-md font-extrabold flex items-center gap-1.5 transition-all ${
                          viewMode === "json"
                            ? "bg-white text-slate-700 shadow-sm"
                            : "text-slate-400 hover:text-slate-700"
                        }`}
                      >
                        <Table className="w-3 h-3" /> Raw JSON Console
                      </button>
                    </div>

                    <button 
                      onClick={fetchDatabaseData}
                      className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200"
                      title="Refresh collection data"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* VISUAL INSIGHTS VIEW MODE */}
                {viewMode === "visual" ? (
                  selectedCollection === "telemetry_history" ? (
                    <div className="space-y-6">
                      
                      {/* Live Telemetry Capture Recorder Header Card */}
                      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 text-white rounded-xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden">
                        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial-gradient from-indigo-500/10 to-transparent pointer-events-none" />
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">LIVE PITWALL TELEMETRY RECORDER</span>
                          </div>
                          <h4 className="text-sm font-bold text-white">Active session capture loop connected</h4>
                          <p className="text-xs text-slate-300">
                            Current vehicle state: <span className="font-mono text-indigo-300 font-bold">Speed: {telemetry.speed} km/h</span> | <span className="font-mono text-indigo-300 font-bold">RPM: {telemetry.rpm}</span> | <span className="font-mono text-indigo-300 font-bold">Lap {telemetry.lap}/{telemetry.totalLaps}</span>
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={handleStoreLiveTelemetry}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow transition-all cursor-pointer hover:scale-102"
                          >
                            <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" /> Commit Live Snapshot
                          </button>
                          <button
                            onClick={handleSeedSimulatedRun}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-lg border border-slate-700 transition-all cursor-pointer"
                            title="Insert 10 sample race laps instantly for analytical visualizations"
                          >
                            ⚡ Seed Test-Run (10 Laps)
                          </button>
                        </div>
                      </div>

                      {/* Filter/Snapshot evaluation */}
                      {(() => {
                        const snapDocs = logsList.filter(l => l.telemetrySnapshot);
                        if (snapDocs.length === 0) {
                          return (
                            <div className="bg-white border border-slate-100 rounded-xl p-8 text-center space-y-4 shadow-sm max-w-xl mx-auto">
                              <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                                <TrendingUp className="w-6 h-6" />
                              </div>
                              <div className="space-y-1">
                                <h4 className="text-sm font-extrabold text-slate-800">No Telemetry Snapshot Documents Found</h4>
                                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                                  The `telemetry_history` collection has {logsList.length} text logs, but no structured vehicle telemetry snapshots have been committed yet.
                                </p>
                              </div>
                              <div className="flex justify-center gap-3 pt-2">
                                <button
                                  onClick={handleSeedSimulatedRun}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-lg shadow"
                                >
                                  Seed Simulated 10-Lap Run
                                </button>
                                <button
                                  onClick={handleStoreLiveTelemetry}
                                  className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-lg hover:bg-slate-50"
                                >
                                  Store Current Live Lap
                                </button>
                              </div>
                            </div>
                          );
                        }

                        // Parse coordinates chronologically (older logs first)
                        const sortedSnaps = [...snapDocs].reverse();
                        const chartData = sortedSnaps.map((doc, idx) => {
                          const snap = doc.telemetrySnapshot!;
                          return {
                            name: `Lap ${snap.lap}`,
                            time: new Date(doc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                            Speed: snap.speed,
                            RPM: snap.rpm,
                            Battery: snap.batterySoC,
                            MotorTemp: snap.motorTemp,
                            TireWear: snap.tireWear,
                            Sector: snap.sector
                          };
                        });

                        const speeds = chartData.map(d => d.Speed);
                        const temps = chartData.map(d => d.MotorTemp);
                        const batteries = chartData.map(d => d.Battery);

                        return (
                          <div className="space-y-6">
                            {/* KPI cards grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Stored Snapshots</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-lg font-black text-indigo-600">{chartData.length}</span>
                                  <span className="text-[9px] text-slate-400 font-bold">runs</span>
                                </div>
                              </div>
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Avg Logged Speed</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-lg font-black text-slate-800">
                                    {(speeds.reduce((a, b) => a + b, 0) / speeds.length).toFixed(1)}
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-bold">km/h</span>
                                </div>
                              </div>
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Peak Motor Temp</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-lg font-black text-rose-600">{Math.max(...temps)}</span>
                                  <span className="text-[9px] text-slate-400 font-bold">°C</span>
                                </div>
                              </div>
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Min Battery SoC</span>
                                <div className="flex items-baseline gap-1">
                                  <span className="text-lg font-black text-emerald-600">{Math.min(...batteries)}</span>
                                  <span className="text-[9px] text-slate-400 font-bold">%</span>
                                </div>
                              </div>
                            </div>

                            {/* Dual charts rendering */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                              {/* Velocity vs Motor Temperature line chart */}
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-3">
                                <div className="text-left">
                                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Activity className="w-3.5 h-3.5 text-indigo-500" /> Velocity & Thermal Duty Cycles
                                  </h4>
                                  <p className="text-[10px] text-slate-400">Motor temperature escalation mapped against straightline speed chronologically.</p>
                                </div>
                                <div className="h-[220px] w-full text-xs font-mono">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                      <XAxis dataKey="name" stroke="#94a3b8" />
                                      <YAxis yAxisId="left" stroke="#6366f1" />
                                      <YAxis yAxisId="right" orientation="right" stroke="#f43f5e" />
                                      <Tooltip contentStyle={{ fontFamily: "monospace", fontSize: "10px" }} />
                                      <Legend wrapperStyle={{ fontSize: "10px" }} />
                                      <Line yAxisId="left" type="monotone" dataKey="Speed" name="Speed (km/h)" stroke="#6366f1" strokeWidth={2.5} activeDot={{ r: 6 }} />
                                      <Line yAxisId="right" type="monotone" dataKey="MotorTemp" name="Motor Temp (°C)" stroke="#f43f5e" strokeWidth={2.5} />
                                    </LineChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>

                              {/* Battery degradation and tire wear Area chart */}
                              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-3">
                                <div className="text-left">
                                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Battery Depletion & Mechanical Wear
                                  </h4>
                                  <p className="text-[10px] text-slate-400">Correlating progressive cell energy decline alongside cumulative tire degradation.</p>
                                </div>
                                <div className="h-[220px] w-full text-xs font-mono">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                                      <defs>
                                        <linearGradient id="colorBattery" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorWear" x1="0" y1="0" x2="0" y2="1">
                                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                        </linearGradient>
                                      </defs>
                                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                      <XAxis dataKey="name" stroke="#94a3b8" />
                                      <YAxis stroke="#94a3b8" />
                                      <Tooltip contentStyle={{ fontFamily: "monospace", fontSize: "10px" }} />
                                      <Legend wrapperStyle={{ fontSize: "10px" }} />
                                      <Area type="monotone" dataKey="Battery" name="Battery SoC (%)" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorBattery)" />
                                      <Area type="monotone" dataKey="TireWear" name="Tire Wear (%)" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorWear)" />
                                    </AreaChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Visual Log Stream / Timeline */}
                      <div className="space-y-3 text-left">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Chronological Document Timeline</h4>
                          <span className="text-[10px] text-slate-400 font-bold font-mono">MongoDB _id sorted</span>
                        </div>

                        <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
                          {logsList.length === 0 ? (
                            <p className="text-xs text-slate-400 italic py-4 text-center">No document entries found in telemetry_history collection.</p>
                          ) : (
                            logsList.map((doc, idx) => {
                              const hasSnapshot = !!doc.telemetrySnapshot;
                              const snap = doc.telemetrySnapshot;
                              
                              // Color scheme based on log type
                              let typeColor = "bg-slate-100 text-slate-700 border-slate-200";
                              let dotColor = "bg-slate-400";
                              if (doc.type === "INFO") {
                                typeColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                                dotColor = "bg-emerald-500";
                              } else if (doc.type === "WARNING") {
                                typeColor = "bg-amber-50 text-amber-700 border-amber-100";
                                dotColor = "bg-amber-500";
                              } else if (doc.type === "CRITICAL") {
                                typeColor = "bg-rose-50 text-rose-700 border-rose-100";
                                dotColor = "bg-rose-500";
                              } else if (doc.type === "DIAGNOSTIC") {
                                typeColor = "bg-blue-50 text-blue-700 border-blue-100";
                                dotColor = "bg-blue-500";
                              }

                              return (
                                <div 
                                  key={doc._id} 
                                  className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:border-slate-200 transition-all flex flex-col md:flex-row gap-4 justify-between items-start md:items-center relative overflow-hidden"
                                >
                                  {/* Left side level and content */}
                                  <div className="space-y-1.5 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${typeColor} flex items-center gap-1`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                                        {doc.type}
                                      </span>
                                      
                                      <span className="text-[10px] text-slate-400 font-mono">
                                        {new Date(doc.timestamp).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                      </span>

                                      {hasSnapshot && (
                                        <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-black uppercase flex items-center gap-0.5">
                                          <LayoutGrid className="w-2.5 h-2.5" /> Snapshot Included
                                        </span>
                                      )}

                                      <span className="text-[10px] text-slate-300 font-mono hidden sm:inline">_id: "{doc._id}"</span>
                                    </div>

                                    <p className="text-xs font-bold text-slate-700 leading-relaxed text-left">{doc.message}</p>

                                    {/* Small visual specs line of snapshot if included */}
                                    {hasSnapshot && snap && (
                                      <div className="bg-slate-50 border border-slate-100/80 rounded-lg p-2 max-w-xl text-[10px] font-mono text-slate-500 grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
                                        <div>🏁 Lap: <span className="font-extrabold text-slate-800">{snap.lap}</span></div>
                                        <div>⚡ Speed: <span className="font-extrabold text-slate-800">{snap.speed} km/h</span></div>
                                        <div>🔋 Battery: <span className="font-extrabold text-slate-800">{snap.batterySoC}%</span></div>
                                        <div>🌡️ Motor: <span className="font-extrabold text-slate-800">{snap.motorTemp}°C</span></div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Delete action button */}
                                  <button
                                    onClick={() => handleDeleteLog(doc._id)}
                                    className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                                    title="Delete document record from collection"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* USERS COLLECTION VISUAL DETAILS */
                    <div className="space-y-6 text-left">
                      
                      {/* KPI cards and distribution visual */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Users counts and summaries */}
                        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                          <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider block">Credential Database Summary</h4>
                          
                          <div className="space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500">System Admin:</span>
                              <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-black text-[10px]">
                                {usersList.filter(u => u.role === "admin" || u.role === "system admin").length} Accounts
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500">Telemetry Analysts:</span>
                              <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-black text-[10px]">
                                {usersList.filter(u => u.role === "telemetry analyst").length} Accounts
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500">Accumulator Chiefs:</span>
                              <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-black text-[10px]">
                                {usersList.filter(u => u.role === "accumulator chief").length} Accounts
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs border-t border-slate-50 pt-2">
                              <span className="text-slate-600 font-bold">Total Operations Users:</span>
                              <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded font-black text-xs">
                                {usersList.length}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Recharts user roles Distribution */}
                        {(() => {
                          const rolesMap: Record<string, number> = {};
                          usersList.forEach(u => {
                            rolesMap[u.role] = (rolesMap[u.role] || 0) + 1;
                          });
                          const rolesData = Object.entries(rolesMap).map(([role, count]) => ({
                            name: role.toUpperCase(),
                            value: count
                          }));

                          const COLORS = ["#6366f1", "#10b981", "#3b82f6", "#f59e0b", "#a855f7"];

                          return (
                            <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-3 col-span-2 flex flex-col justify-between">
                              <div>
                                <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider block">Operator Role Allocation</h4>
                                <p className="text-[10px] text-slate-400">Bar visualization of allocated operations team member security groups.</p>
                              </div>
                              <div className="h-[130px] w-full text-xs font-mono">
                                <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={rolesData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                                    <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '9px' }} />
                                    <YAxis stroke="#94a3b8" allowDecimals={false} />
                                    <Tooltip />
                                    <Bar dataKey="value" name="Operator Count" radius={[4, 4, 0, 0]}>
                                      {rolesData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                      ))}
                                    </Bar>
                                  </BarChart>
                                </ResponsiveContainer>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Visual user directory cards */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-2">Active Team Credentials Directory</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {usersList.map((usr) => {
                            const isSelf = usr.username === currentUser?.username;
                            const isSeedAdmin = usr.username === "admin";
                            
                            // Role Badge styles
                            let roleStyle = "bg-slate-50 border-slate-200 text-slate-700";
                            if (usr.role === "admin" || usr.role === "system admin") {
                              roleStyle = "bg-indigo-50 border-indigo-100 text-indigo-700";
                            } else if (usr.role === "accumulator chief") {
                              roleStyle = "bg-emerald-50 border-emerald-100 text-emerald-700";
                            } else if (usr.role === "team lead") {
                              roleStyle = "bg-blue-50 border-blue-100 text-blue-700";
                            } else if (usr.role === "telemetry analyst") {
                              roleStyle = "bg-purple-50 border-purple-100 text-purple-700";
                            }

                            return (
                              <div 
                                key={usr._id} 
                                className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-start gap-3 justify-between hover:border-slate-200 transition-all relative overflow-hidden"
                              >
                                <div className="flex gap-3">
                                  {/* Initials avatar circle */}
                                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 flex items-center justify-center font-bold text-xs text-indigo-700 shrink-0 uppercase">
                                    {usr.username.substring(0, 2)}
                                  </div>
                                  <div className="space-y-1 text-left">
                                    <div className="flex items-center gap-1.5">
                                      <h5 className="font-bold text-xs text-slate-800">@{usr.username}</h5>
                                      {isSelf && (
                                        <span className="text-[8px] bg-slate-100 text-slate-500 font-extrabold px-1 py-0.5 rounded uppercase">Self</span>
                                      )}
                                    </div>
                                    <span className={`text-[8px] uppercase font-black px-1.5 py-0.5 rounded border block w-fit ${roleStyle}`}>
                                      {usr.role}
                                    </span>
                                    <p className="text-[10px] text-slate-400 font-medium font-sans">
                                      Joined {isSeedAdmin ? "Auto-Seeded" : new Date(usr.createdAt).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>

                                {/* Actions */}
                                {!isSeedAdmin && !isSelf ? (
                                  <button
                                    onClick={() => handleDeleteUser(usr._id)}
                                    className="text-slate-300 hover:text-rose-600 transition-all p-1"
                                    title="Revoke access permissions permanently"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <span className="text-[9px] text-slate-300 italic">Lock</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  /* ORIGINAL RAW JSON VIEW MODE */
                  <div className="space-y-4">
                    {/* Original Log Creator form */}
                    {selectedCollection === "telemetry_history" && (
                      <form onSubmit={handleAddLog} className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl flex flex-col md:flex-row gap-3 items-end">
                        <div className="w-full md:w-1/4 space-y-1 text-left">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Type</label>
                          <select 
                            value={logType}
                            onChange={(e) => setLogType(e.target.value)}
                            className="bg-white text-slate-700 border border-slate-200 text-xs rounded-lg py-1.5 px-3 w-full outline-none focus:border-indigo-500 transition-all font-bold"
                          >
                            <option value="INFO">INFO</option>
                            <option value="WARNING">WARNING</option>
                            <option value="CRITICAL">CRITICAL</option>
                            <option value="DIAGNOSTIC">DIAGNOSTIC</option>
                          </select>
                        </div>

                        <div className="flex-1 space-y-1 w-full text-left">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Insert Log message document</label>
                          <input 
                            type="text"
                            placeholder="Type system alert, pit strategy notice, etc."
                            value={logMessage}
                            onChange={(e) => setLogMessage(e.target.value)}
                            className="bg-white text-slate-800 border border-slate-200 text-xs rounded-lg py-1.5 px-3 w-full outline-none focus:border-indigo-500 transition-all"
                            required
                          />
                        </div>

                        <button 
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1 shrink-0 h-[34px] shadow cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Insert Doc
                        </button>
                      </form>
                    )}

                    {/* Original JSON list viewport */}
                    <div className="bg-slate-900 text-slate-200 font-mono text-[11px] rounded-xl p-5 border border-slate-800 max-h-[500px] overflow-y-auto space-y-4 shadow-xl text-left">
                      {selectedCollection === "telemetry_history" ? (
                        logsList.length === 0 ? (
                          <p className="text-slate-500 italic">No document entries found in telemetry_history collection.</p>
                        ) : (
                          logsList.map((doc, idx) => (
                            <div key={doc._id} className="border-b border-slate-800/80 pb-3 last:border-0 last:pb-0">
                              <div className="flex items-center justify-between text-slate-500 text-[10px] mb-1">
                                <span className="flex items-center gap-2">
                                  <span>Document {idx + 1} of {logsList.length}</span>
                                  <span className="text-indigo-400 font-bold font-sans uppercase">_id: "{doc._id}"</span>
                                </span>
                                <button
                                  onClick={() => handleDeleteLog(doc._id)}
                                  className="text-rose-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                                  title="Delete log document from collection"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <pre className="overflow-x-auto text-emerald-400">
                                {JSON.stringify({
                                  _id: doc._id,
                                  type: doc.type,
                                  message: doc.message,
                                  timestamp: doc.timestamp,
                                  telemetrySnapshot: doc.telemetrySnapshot || undefined
                                }, null, 2)}
                              </pre>
                            </div>
                          ))
                        )
                      ) : (
                        usersList.length === 0 ? (
                          <p className="text-slate-500 italic">No user accounts found in users collection.</p>
                        ) : (
                          usersList.map((doc, idx) => (
                            <div key={doc._id} className="border-b border-slate-800/80 pb-3 last:border-0 last:pb-0">
                              <div className="flex items-center justify-between text-slate-500 text-[10px] mb-1">
                                <span className="flex items-center gap-2">
                                  <span>Document {idx + 1} of {usersList.length}</span>
                                  <span className="text-indigo-400 font-bold font-sans uppercase">_id: "{doc._id}"</span>
                                </span>
                                {doc.username !== "admin" && doc.username !== currentUser?.username && (
                                  <button
                                    onClick={() => handleDeleteUser(doc._id)}
                                    className="text-rose-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                                    title="Delete user document from collection"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <pre className="overflow-x-auto text-sky-400">
                                {JSON.stringify({
                                  _id: doc._id,
                                  username: doc.username,
                                  role: doc.role,
                                  createdAt: doc.createdAt
                                }, null, 2)}
                              </pre>
                            </div>
                          ))
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSubTab === "settings" && (
            <div className="bg-white border border-slate-100 rounded-xl p-6 max-w-2xl shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="font-extrabold text-sm text-slate-800">Dynamic Telemetry Configurations</h3>
                <p className="text-xs text-slate-400 mt-0.5">Control simulation constraints and safety warning thresholds live.</p>
              </div>

              <form onSubmit={handleUpdateSettings} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Motor Temperature Cutoff Warning</label>
                    <input 
                      type="text"
                      value={systemSettings.motorCutoff}
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, motorCutoff: e.target.value }))}
                      className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-mono shadow-inner font-bold"
                    />
                    <p className="text-[10px] text-slate-400">Updates live system shutoff loops upon saving.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Broadcast Update Pace</label>
                    <select 
                      value={systemSettings.updateRate}
                      onChange={(e) => setSystemSettings(prev => ({ ...prev, updateRate: e.target.value }))}
                      className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-bold shadow-inner"
                    >
                      <option value="Real-Time Broadcast (50ms interval)">Real-Time Broadcast (50ms interval)</option>
                      <option value="Optimal Monitor (100ms interval)">Optimal Monitor (100ms interval)</option>
                      <option value="Safe Buffer (500ms interval)">Safe Buffer (500ms interval)</option>
                      <option value="Power Save Mode (1000ms interval)">Power Save Mode (1000ms interval)</option>
                    </select>
                    <p className="text-[10px] text-slate-400">Interval speed for broadcasting to pitlane clients.</p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Dynamic Safety Alert Thresholds</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-600 block">Motor Thermal Limit (°C)</label>
                      <input 
                        type="number"
                        min="50"
                        max="150"
                        value={systemSettings.alertThresholds?.motorTempMax ?? 85}
                        onChange={(e) => setSystemSettings(prev => ({
                          ...prev,
                          alertThresholds: {
                            ...(prev.alertThresholds || { motorTempMax: 85, batteryMinVoltage: 320, tireWearLimit: 50 }),
                            motorTempMax: Number(e.target.value)
                          }
                        }))}
                        className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-mono font-bold"
                      />
                      <p className="text-[9px] text-slate-400">Trigger critical alarms when exceeded.</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-600 block">Min Battery Voltage (V)</label>
                      <input 
                        type="number"
                        min="250"
                        max="450"
                        value={systemSettings.alertThresholds?.batteryMinVoltage ?? 320}
                        onChange={(e) => setSystemSettings(prev => ({
                          ...prev,
                          alertThresholds: {
                            ...(prev.alertThresholds || { motorTempMax: 85, batteryMinVoltage: 320, tireWearLimit: 50 }),
                            batteryMinVoltage: Number(e.target.value)
                          }
                        }))}
                        className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-mono font-bold"
                      />
                      <p className="text-[9px] text-slate-400">Lower limit for safe cell discharge state.</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-600 block">Tire Wear Limit (%)</label>
                      <input 
                        type="number"
                        min="10"
                        max="90"
                        value={systemSettings.alertThresholds?.tireWearLimit ?? 50}
                        onChange={(e) => setSystemSettings(prev => ({
                          ...prev,
                          alertThresholds: {
                            ...(prev.alertThresholds || { motorTempMax: 85, batteryMinVoltage: 320, tireWearLimit: 50 }),
                            tireWearLimit: Number(e.target.value)
                          }
                        }))}
                        className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-mono font-bold"
                      />
                      <p className="text-[9px] text-slate-400">Triggers replacement warning prompts.</p>
                    </div>
                  </div>
                </div>

                {systemSettings.updatedAt && (
                  <p className="text-[10px] text-slate-400 italic">
                    Last saved configuration committed on: {new Date(systemSettings.updatedAt).toLocaleString()}
                  </p>
                )}

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-md transition-colors"
                  >
                    Commit Settings Document
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeSubTab === "members" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Operators Table */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Pitwall Operators</h3>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                    {usersList.length} Operators Registered
                  </span>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                        <th className="p-4">_id</th>
                        <th className="p-4">Username</th>
                        <th className="p-4">Role / Permission</th>
                        <th className="p-4">Registration Date</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {usersList.map((usr) => (
                        <tr key={usr._id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-mono text-[10px] text-slate-400">{usr._id}</td>
                          <td className="p-4 font-bold text-slate-800">@{usr.username}</td>
                          <td className="p-4">
                            <span className={`font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border ${
                              usr.role === "admin" || usr.role === "system admin"
                                ? "bg-indigo-50 border-indigo-100 text-indigo-700"
                                : usr.role === "accumulator chief"
                                ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                : usr.role === "team lead"
                                ? "bg-blue-50 border-blue-100 text-blue-700"
                                : "bg-slate-50 border-slate-100 text-slate-700"
                            }`}>
                              {usr.role}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500 font-medium">
                            {usr.username === "admin" ? "Automatic Seeding" : new Date(usr.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="p-4 text-right">
                            {usr.username !== "admin" && usr.username !== currentUser?.username ? (
                              <button
                                onClick={() => handleDeleteUser(usr._id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Revoke team member permissions"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic px-2 font-medium">Locked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add operator sidebar form */}
              <div className="lg:col-span-4 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Register New Operator</h3>
                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-4">
                  {newOpError && (
                    <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg flex items-start gap-2 text-rose-700 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                      <span>{newOpError}</span>
                    </div>
                  )}
                  {newOpSuccess && (
                    <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg flex items-start gap-2 text-emerald-700 text-xs">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                      <span>{newOpSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleAddNewOperator} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Username</label>
                      <input 
                        type="text"
                        placeholder="e.g. karthik_v"
                        value={newOpUsername}
                        onChange={(e) => setNewOpUsername(e.target.value)}
                        className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all shadow-inner"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Temporary Password</label>
                      <input 
                        type="password"
                        placeholder="••••••••"
                        value={newOpPassword}
                        onChange={(e) => setNewOpPassword(e.target.value)}
                        className="bg-slate-50 text-slate-800 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all shadow-inner"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Permission Level / Role</label>
                      <select
                        value={newOpRole}
                        onChange={(e) => setNewOpRole(e.target.value)}
                        className="bg-slate-50 text-slate-700 border border-slate-200 text-xs rounded-lg py-2 px-3 w-full outline-none focus:border-indigo-500 transition-all font-bold font-sans shadow-inner"
                      >
                        <option value="system admin">system admin</option>
                        <option value="accumulator chief">accumulator chief</option>
                        <option value="team lead">team lead</option>
                        <option value="telemetry analyst">telemetry analyst</option>
                        <option value="pit engineer">pit engineer</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-xs py-2.5 rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-4 h-4" /> Add Operator
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
