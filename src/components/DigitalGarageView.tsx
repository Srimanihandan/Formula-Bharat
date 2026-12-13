import React, { useState } from "react";
import { 
  Wrench, 
  Layers, 
  Cpu, 
  Shield, 
  Maximize, 
  Leaf, 
  Clipboard, 
  TrendingUp, 
  Check, 
  ExternalLink,
  ChevronRight,
  RotateCw,
  Box,
  Coins,
  History,
  FileSpreadsheet
} from "lucide-react";

export default function DigitalGarageView() {
  const [activeTab, setActiveTab] = useState<"spec" | "twin" | "bom" | "history">("spec");
  const [wireframeView, setWireframeView] = useState<"stress" | "aero" | "standard">("standard");
  const [isRotating, setIsRotating] = useState(true);
  const [angle, setAngle] = useState(0);

  React.useEffect(() => {
    let animationFrame: number;
    if (isRotating) {
      const animate = () => {
        setAngle((prev) => (prev + 1) % 360);
        animationFrame = requestAnimationFrame(animate);
      };
      animationFrame = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(animationFrame);
  }, [isRotating]);

  const specs = {
    Powertrain: [
      { name: "Motor Model", value: "Emrax 228 MV (Medium Voltage)" },
      { name: "Peak Torque", value: "240 Nm @ 450A" },
      { name: "Peak Power", value: "109 kW (146 hp)" },
      { name: "Max speed", value: "6,500 RPM" },
      { name: "Inverter", value: "Bamocar D3 controller" },
      { name: "Transmission", value: "Single-stage chain reduction 3.5:1" }
    ],
    Accumulator: [
      { name: "Cell Chemistry", value: "LiFePO4 Pouch Cells (A123)" },
      { name: "Total Capacity", value: "7.2 kWh" },
      { name: "Max Voltage", value: "400.2 V (96S 2P)" },
      { name: "Nominal Voltage", value: "316.8 V" },
      { name: "BMS System", value: "Orion BMS 2 (CAN-enabled)" },
      { name: "Enclosure material", value: "1.5mm 6061-T6 Aluminum with Nomex insulation" }
    ],
    "Chassis & Aero": [
      { name: "Frame Construction", value: "Carbon fiber monocoque front, steel tube rear bulkhead" },
      { name: "Impact Attenuator", value: "Standard honeycomb aluminum block (FB-compliant)" },
      { name: "Aero Elements", value: "3-element front wing, 4-element rear wing with DRS" },
      { name: "Underbody Diffuser", value: "Carbon composite with integrated venturi tunnels" },
      { name: "Total Weight", value: "195 kg (dry)" },
      { name: "Weight Distribution", value: "48% Front / 52% Rear" }
    ],
    "Suspension & Steering": [
      { name: "Front Suspension", value: "Double unequal-length A-arms, pull-rod actuated" },
      { name: "Rear Suspension", value: "Double unequal-length A-arms, push-rod actuated" },
      { name: "Dampers", value: "Ohlins TTX25 MkII double-adjustable" },
      { name: "Wheel hubs", value: "Custom CNC-machined 7075-T6 aluminum" },
      { name: "Steering Ratio", value: "4.5:1 with quick-release momo racing rack" }
    ]
  };

  const bomItems = [
    { code: "E07-PW-01", desc: "Emrax 228 MV Electric Motor", cat: "Powertrain", qty: 1, cost: "$5,200", status: "Received", co2: "120 kg" },
    { code: "E07-AC-12", desc: "A123 AMP20m1HD-A LiFePO4 Cells", cat: "Accumulator", qty: 192, cost: "$4,800", status: "Received", co2: "350 kg" },
    { code: "E07-CH-04", desc: "Carbon Fiber Prepreg (Toray T700)", cat: "Chassis", qty: 1, cost: "$3,100", status: "Received", co2: "90 kg" },
    { code: "E07-SU-08", desc: "Ohlins TTX25 Dampers Set", cat: "Suspension", qty: 4, cost: "$2,400", status: "Received", co2: "25 kg" },
    { code: "E07-BR-02", desc: "AP Racing 4-Piston Calipers", cat: "Braking", qty: 4, cost: "$1,600", status: "Received", co2: "15 kg" },
    { code: "E07-EL-15", desc: "Orion BMS 2 Central Controller", cat: "Electronics", qty: 1, cost: "$1,200", status: "Received", co2: "8 kg" },
  ];

  const designHistory = [
    { ver: "v3.2", date: "June 20, 2026", author: "Priya M.", notes: "Aerodynamic wing profiles updated to improve lateral high-speed downforce by 8.4%." },
    { ver: "v3.1", date: "May 14, 2026", author: "Neha S.", notes: "Accumulator casing wall reinforced with 1.5mm aluminum sheet, pass-through connectors certified." },
    { ver: "v3.0", date: "April 02, 2026", author: "Arjun R.", notes: "Chassis bulkhead structural FEA completed; front suspension pickup points stiffened." },
    { ver: "v2.0", date: "Jan 15, 2026", author: "Rahul K.", notes: "Initial CAD release including full packaging configuration of Bamocar inverter and Emrax assembly." }
  ];

  return (
    <div className="space-y-6 text-left" id="digital-garage-container">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Wrench className="w-5 h-5 text-indigo-600 animate-spin-slow" /> E07 Digital Garage & Specifications
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete vehicle design twin, bill of materials (BOM), design iterations, and environmental footprint tracking.
          </p>
        </div>
        
        {/* Navigation within Garage */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button 
            onClick={() => setActiveTab("spec")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "spec" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Vehicle Specs
          </button>
          <button 
            onClick={() => setActiveTab("twin")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "twin" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            3D Twin Viewer
          </button>
          <button 
            onClick={() => setActiveTab("bom")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "bom" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            BOM & Sourcing
          </button>
          <button 
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === "history" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Design Log
          </button>
        </div>
      </div>

      {activeTab === "spec" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {Object.entries(specs).map(([category, items]) => (
            <div key={category} className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-indigo-700 uppercase tracking-widest border-b border-slate-100 pb-2 flex items-center gap-2">
                <Box className="w-3.5 h-3.5" /> {category}
              </h3>
              <div className="space-y-2.5 text-xs">
                {items.map((it) => (
                  <div key={it.name} className="flex justify-between items-center py-1 border-b border-slate-50">
                    <span className="text-slate-500 font-semibold">{it.name}</span>
                    <span className="text-slate-800 font-extrabold text-right">{it.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "twin" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* SVG Twin Canvas render (Isometric Wireframe Car) */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[380px] flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute top-4 left-4 z-10 space-y-1">
              <span className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">Live Digital Twin</span>
              <h4 className="text-sm font-black text-white uppercase">E07 Monocoque Wireframe</h4>
            </div>

            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <button 
                onClick={() => setWireframeView("standard")}
                className={`px-2 py-1 rounded text-[9px] font-black uppercase border transition-all ${wireframeView === "standard" ? "bg-indigo-600 border-indigo-500 text-white" : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"}`}
              >
                Standard
              </button>
              <button 
                onClick={() => setWireframeView("stress")}
                className={`px-2 py-1 rounded text-[9px] font-black uppercase border transition-all ${wireframeView === "stress" ? "bg-rose-600 border-rose-500 text-white" : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"}`}
              >
                Stress Overlays
              </button>
              <button 
                onClick={() => setWireframeView("aero")}
                className={`px-2 py-1 rounded text-[9px] font-black uppercase border transition-all ${wireframeView === "aero" ? "bg-emerald-600 border-emerald-500 text-white" : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"}`}
              >
                CFD Airflow
              </button>
            </div>

            {/* Rotating SVG Car Assembly Rendering */}
            <div className="flex-1 flex items-center justify-center py-6 min-h-[250px]">
              <svg 
                viewBox="0 0 400 200" 
                className="w-full max-w-md h-full transition-transform duration-500"
                style={{ transform: `rotateY(${angle}deg)` }}
              >
                <g strokeWidth={1} fill="none">
                  {/* Outer safety envelope/chassis */}
                  <polygon 
                    points="60,100 120,70 280,70 340,100 280,130 120,130" 
                    stroke={wireframeView === "stress" ? "#f43f5e" : wireframeView === "aero" ? "#10b981" : "#6366f1"} 
                    strokeOpacity={0.6}
                    strokeWidth={1.5}
                  />
                  {/* Monocoque nose cone */}
                  <polygon 
                    points="340,100 280,70 280,130" 
                    stroke={wireframeView === "stress" ? "#f43f5e" : "#4f46e5"} 
                  />
                  {/* Cockpit ring */}
                  <ellipse cx="200" cy="100" rx="35" ry="18" stroke="#ffffff" strokeWidth={1.5} />
                  
                  {/* Wheels */}
                  <circle cx="100" cy="65" r="22" stroke="#475569" strokeWidth={2} />
                  <circle cx="100" cy="135" r="22" stroke="#475569" strokeWidth={2} />
                  <circle cx="300" cy="65" r="22" stroke="#475569" strokeWidth={2} />
                  <circle cx="300" cy="135" r="22" stroke="#475569" strokeWidth={2} />

                  {/* CFD streamlines if active */}
                  {wireframeView === "aero" && (
                    <g stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,5">
                      <path d="M 20 50 Q 150 20 380 50" className="animate-[dash_2s_linear_infinite]" />
                      <path d="M 20 100 Q 150 40 380 100" className="animate-[dash_2s_linear_infinite]" />
                      <path d="M 20 150 Q 150 180 380 150" className="animate-[dash_2s_linear_infinite]" />
                    </g>
                  )}

                  {/* Stress localized hot-spots if active */}
                  {wireframeView === "stress" && (
                    <g>
                      <circle cx="120" cy="70" r="12" fill="#ef4444" fillOpacity={0.4} />
                      <circle cx="280" cy="130" r="10" fill="#f59e0b" fillOpacity={0.4} />
                    </g>
                  )}

                  {/* Battery Accumulator container wire representation */}
                  <rect x="150" y="88" width="40" height="24" stroke="#e11d48" strokeWidth={1.5} />
                  
                  {/* Electric motor pack */}
                  <circle cx="120" cy="100" r="10" stroke="#f59e0b" strokeWidth={1.5} />
                </g>
              </svg>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button 
                onClick={() => setIsRotating(!isRotating)}
                className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg transition-all"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin" : ""}`} />
                {isRotating ? "Pause Spin" : "Auto Rotate"}
              </button>
              
              <div className="text-[10px] font-mono text-slate-500">
                ACTIVE VIEWPORT: ISOMETRIC ROTATION MODE
              </div>
            </div>
          </div>

          {/* Right column sidebar: Spec quick actions / twin status */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
                Digital Twin Analytics
              </h3>
              
              <div className="space-y-3.5 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-1">
                  <span className="text-[9px] font-black uppercase text-indigo-600 block">Mechanical Equivalency</span>
                  <div className="flex justify-between items-center text-slate-800 font-extrabold">
                    <span>Monocoque Shear Strength</span>
                    <span className="font-mono text-emerald-600">PASS (38.2 kN)</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-1">
                  <span className="text-[9px] font-black uppercase text-indigo-600 block">Battery Fire Retardancy</span>
                  <div className="flex justify-between items-center text-slate-800 font-extrabold">
                    <span>Nomex Layering Standard</span>
                    <span className="font-mono text-emerald-600">UL94 V-0</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-1">
                  <span className="text-[9px] font-black uppercase text-indigo-600 block">Aerodynamic Downforce</span>
                  <div className="flex justify-between items-center text-slate-800 font-extrabold">
                    <span>Target @ 100 km/h</span>
                    <span className="font-mono text-slate-700">145 kg Down</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ecological / Carbon offset tracker block */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-black text-indigo-900 uppercase tracking-wide flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-emerald-600" /> Eco & Carbon Footprint
              </h3>
              <p className="text-[11px] text-indigo-950 leading-relaxed">
                Our E07 EV prototype tracks aggregate design carbon footprint to optimize lifecycle composite recycling metrics.
              </p>
              
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-white/80 p-2 border border-indigo-100 rounded-lg">
                  <span className="text-[9.5px] text-indigo-500 font-bold block leading-none">BOM Footprint</span>
                  <span className="text-xs font-extrabold font-mono text-slate-800 block mt-1">623 kg CO₂e</span>
                </div>
                <div className="bg-white/80 p-2 border border-indigo-100 rounded-lg">
                  <span className="text-[9.5px] text-indigo-500 font-bold block leading-none">Recyclability</span>
                  <span className="text-xs font-extrabold font-mono text-slate-800 block mt-1">82.4% Specs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "bom" && (
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-emerald-600" /> E07 Master Bill of Materials (BOM)
            </h3>
            
            <button className="flex items-center gap-1 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg transition-all">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Export SES Cost Report
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                  <th className="p-3">Part Code</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Cost</th>
                  <th className="p-3 text-center">Carbon</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {bomItems.map((item) => (
                  <tr key={item.code} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono font-bold text-indigo-700">{item.code}</td>
                    <td className="p-3 font-medium text-slate-800">{item.desc}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-600 font-bold text-[9px] uppercase px-1.5 py-0.5 rounded-full">
                        {item.cat}
                      </span>
                    </td>
                    <td className="p-3 text-center font-mono">{item.qty}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-800">{item.cost}</td>
                    <td className="p-3 text-center font-mono text-slate-400">{item.co2}</td>
                    <td className="p-3 text-right">
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold text-[9px] uppercase px-1.5 py-0.5 rounded">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 shadow-sm space-y-6">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <History className="w-4 h-4 text-indigo-600" /> Chassis & Aero Iterative Design Log
          </h3>

          <div className="relative pl-6 border-l border-slate-100 space-y-6">
            {designHistory.map((log) => (
              <div key={log.ver} className="relative">
                {/* Visual bullet marker */}
                <span className="absolute -left-9.5 top-0.5 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white shadow" />
                
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black font-mono bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded text-indigo-700">
                      {log.ver}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">{log.date}</span>
                    <span className="text-[10px] text-slate-500 font-bold">&bull; {log.author}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {log.notes}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
