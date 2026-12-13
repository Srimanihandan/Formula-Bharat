export default function WelcomeHeader() {
  return (
    <div 
      id="welcome-banner" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative shadow-sm transition-colors duration-200"
    >
      {/* Decorative backdrop glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-100/20 dark:bg-blue-900/10 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-emerald-100/10 dark:bg-emerald-900/5 blur-2xl rounded-full pointer-events-none" />

      {/* Greeting and Text content */}
      <div className="flex-1 space-y-3 z-10">
        <span className="text-[10px] font-extrabold tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-900/40">
          PIT WALL INTELLIGENCE
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-tight mt-1">
          Welcome to <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Formula Bharat</span> Racing Platform
        </h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed font-semibold">
          Real-time monitoring, advanced lap-by-lap telemetry, and intelligent race engineering insights for peak student formula EV race car performance.
        </p>
      </div>

      {/* Highly stylized Formula-style SVG race car graphic */}
      <div className="w-full md:w-80 lg:w-[360px] h-32 relative flex items-center justify-center shrink-0 z-10">
        <svg 
          viewBox="0 0 600 220" 
          className="w-full h-full drop-shadow-[0_10px_15px_rgba(37,99,235,0.1)] animate-pulse" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadows */}
          <ellipse cx="300" cy="195" rx="250" ry="15" fill="black" opacity="0.1" filter="blur(5px)" />
          
          {/* Main Body Chassis */}
          <path d="M120 160 L180 145 L260 140 L350 140 L440 148 L495 160 L440 172 L180 172 Z" fill="#2563EB" />
          <path d="M180 145 L260 135 L350 135 L440 142 L410 152 L230 152 Z" fill="#1D4ED8" />
          <path d="M260 135 L310 100 L360 135 Z" fill="#1E293B" /> {/* Cockpit / Halo */}
          
          {/* Nosecone */}
          <path d="M440 148 L530 158 L540 160 L530 162 L440 172 Z" fill="#3B82F6" />
          {/* Front Wing */}
          <path d="M510 175 L560 175 L570 155 L550 155 Z" fill="#111827" />
          <path d="M515 173 L565 173 L555 162 L525 162 Z" fill="#2563EB" />
          <rect x="540" y="150" width="8" height="30" fill="#374151" />
          
          {/* Rear Wing */}
          <path d="M90 145 L150 145 L150 105 L90 105 Z" fill="#111827" />
          <rect x="90" y="105" width="60" height="15" fill="#2563EB" />
          <path d="M110 145 L105 185 L120 185 L125 145 Z" fill="#374151" />
          
          {/* Sidepods */}
          <path d="M230 172 Q230 140 290 140 L370 140 Q400 165 400 172 Z" fill="#1E293B" />
          <path d="M240 168 Q240 145 285 145 L355 145 Q380 165 385 168 Z" fill="#0F172A" />
          <text x="300" y="163" fill="#FFFFFF" fontSize="16" fontFamily="sans-serif" fontWeight="900" opacity="0.9">E07</text>
 
          {/* Driver Helmet */}
          <circle cx="325" cy="115" r="14" fill="#000000" />
          <path d="M322 105 Q333 105 336 113 L325 113 Z" fill="#2563EB" />
          <rect x="328" y="110" width="9" height="5" rx="1.5" fill="#38BDF8" /> {/* Visor */}
 
          {/* Exhaust/Engine covers */}
          <path d="M180 145 L220 125 L250 135 Z" fill="#0F172A" />
 
          {/* Rear Wheel (RL) */}
          <circle cx="170" cy="165" r="38" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <circle cx="170" cy="165" r="34" fill="#030712" />
          <circle cx="170" cy="165" r="18" fill="#1F2937" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="170" cy="165" r="6" fill="#3B82F6" />
 
          {/* Front Wheel (FL) */}
          <circle cx="460" cy="165" r="36" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <circle cx="460" cy="165" r="32" fill="#030712" />
          <circle cx="460" cy="165" r="16" fill="#1F2937" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="460" cy="165" r="5" fill="#3B82F6" />
 
          {/* Suspension linkages */}
          <line x1="460" y1="165" x2="390" y2="155" stroke="#94A3B8" strokeWidth="3" />
          <line x1="460" y1="165" x2="390" y2="170" stroke="#94A3B8" strokeWidth="2" />
          <line x1="170" y1="165" x2="230" y2="155" stroke="#94A3B8" strokeWidth="3" />
          <line x1="170" y1="165" x2="230" y2="170" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
