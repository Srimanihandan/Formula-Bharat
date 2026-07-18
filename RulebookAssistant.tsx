import React, { useState, useMemo, useEffect } from "react";
import { 
  BookOpen, 
  Search, 
  FileText, 
  Filter, 
  Check, 
  Cpu, 
  Zap, 
  CheckSquare, 
  AlertTriangle, 
  Sparkles,
  ChevronDown,
  ChevronRight,
  Info,
  Calendar,
  Layers,
  HelpCircle,
  FileCheck,
  Plus,
  Trash2,
  Save,
  CheckCircle2
} from "lucide-react";
import { RULEBOOK_SECTIONS, POINTS_TABLE, RuleSubSection, RuleCategory } from "../data/rulebook";

export default function RulebookAssistant() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  // Rulebook data state with dynamic loading & persistence
  const [rulebookData, setRulebookData] = useState<RuleCategory[]>(() => {
    const saved = localStorage.getItem("custom_rulebook_sections");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing custom rulebook data", e);
      }
    }
    return RULEBOOK_SECTIONS;
  });

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    "overview": true,
    "t_definitions": true,
    "ev_powertrain": true,
    "in_flow": true
  });
  
  // Custom checklist state for team compliance tracking
  const [complianceState, setComplianceState] = useState<Record<string, "compliant" | "review" | "none">>(() => {
    const saved = localStorage.getItem("rulebook_compliance_states");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing compliance states", e);
      }
    }
    return {
      "A1.1.1": "compliant",
      "A1.2.6": "compliant",
      "A2.3.1": "compliant",
      "A4.3.1": "compliant",
      "A4.8.1": "compliant",
      "A4.9.1": "compliant",
      "A6.5.3": "compliant",
      "T1.4.2": "compliant",
      "T2.2.1": "compliant",
      "T2.8.1": "compliant",
      "T4.8.7": "compliant",
      "T4.11.1": "compliant",
      "T6.1.6": "compliant",
      "T6.1.11": "compliant",
      "T8.2.1": "compliant",
      "T11.3.2": "compliant",
      "T11.6.1": "review",
      "T14.9.1": "review",
      "EV2.2.1": "compliant",
      "EV2.2.2": "compliant",
      "EV5.5.15": "compliant",
      "EV5.8.3": "compliant",
      "EV5.8.5": "review",
      "EV6.1.2": "compliant",
      "EV6.1.5": "compliant",
      "IN1.1.2": "compliant",
      "IN7.1.3": "compliant",
      "IN9.2.7": "review"
    };
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("custom_rulebook_sections", JSON.stringify(rulebookData));
  }, [rulebookData]);

  useEffect(() => {
    localStorage.setItem("rulebook_compliance_states", JSON.stringify(complianceState));
  }, [complianceState]);

  // Section Builder Panel Toggle State
  const [showBuilder, setShowBuilder] = useState(false);

  // Form states for adding custom rule section
  const [formCategory, setFormCategory] = useState("admin");
  const [formSubId, setFormSubId] = useState("");
  const [formSubTitle, setFormSubTitle] = useState("");
  const [formSubDescription, setFormSubDescription] = useState("");
  
  // Temporary rules builder array within section
  const [formRules, setFormRules] = useState<{
    code: string;
    text: string;
    isFBUpdate?: boolean;
    isDVUpdate?: boolean;
    complianceCheck?: string;
  }[]>([
    { code: "", text: "", isFBUpdate: false, isDVUpdate: false, complianceCheck: "" }
  ]);

  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  const toggleSection = (id: string) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleComplianceToggle = (ruleCode: string) => {
    setComplianceState(prev => {
      const current = prev[ruleCode] || "none";
      let next: "compliant" | "review" | "none" = "none";
      if (current === "none") next = "compliant";
      else if (current === "compliant") next = "review";
      else next = "none";
      return { ...prev, [ruleCode]: next };
    });
  };

  // Section Builder handlers
  const handleAddRuleRow = () => {
    setFormRules(prev => [...prev, { code: "", text: "", isFBUpdate: false, isDVUpdate: false, complianceCheck: "" }]);
  };

  const handleRemoveRuleRow = (index: number) => {
    if (formRules.length <= 1) return;
    setFormRules(prev => prev.filter((_, i) => i !== index));
  };

  const handleRuleRowChange = (index: number, key: string, value: any) => {
    setFormRules(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      return updated;
    });
  };

  const handleResetBuilder = () => {
    setFormSubId("");
    setFormSubTitle("");
    setFormSubDescription("");
    setFormRules([{ code: "", text: "", isFBUpdate: false, isDVUpdate: false, complianceCheck: "" }]);
    setFormFeedback(null);
  };

  const handleAddSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubId.trim() || !formSubTitle.trim() || !formSubDescription.trim()) {
      setFormFeedback("Error: Please fill in all Subsection details.");
      return;
    }

    // Filter out completely empty rules
    const validatedRules = formRules.filter(r => r.code.trim() !== "" && r.text.trim() !== "");
    if (validatedRules.length === 0) {
      setFormFeedback("Error: You must add at least one complete rule with Code and Text.");
      return;
    }

    const cleanSubId = formSubId.toLowerCase().trim().replace(/[^a-z0-9_]/g, "_");

    setRulebookData(prev => {
      return prev.map(cat => {
        if (cat.id === formCategory) {
          // Check if subsection already exists
          const existingIdx = cat.subsections.findIndex(sub => sub.id === cleanSubId);
          if (existingIdx > -1) {
            // Merge or replace rules
            const updatedSubsections = [...cat.subsections];
            updatedSubsections[existingIdx] = {
              ...updatedSubsections[existingIdx],
              title: formSubTitle,
              description: formSubDescription,
              rules: [...updatedSubsections[existingIdx].rules, ...validatedRules]
            };
            return { ...cat, subsections: updatedSubsections };
          } else {
            // Add as new subsection
            const newSub: RuleSubSection = {
              id: cleanSubId,
              title: formSubTitle,
              description: formSubDescription,
              rules: validatedRules
            };
            return { ...cat, subsections: [...cat.subsections, newSub] };
          }
        }
        return cat;
      });
    });

    // Expand the newly created section automatically
    setExpandedSections(prev => ({ ...prev, [cleanSubId]: true }));
    
    // Success feedback
    setFormFeedback("Success: Rulebook section added successfully!");
    setTimeout(() => {
      setShowBuilder(false);
      handleResetBuilder();
    }, 1500);
  };

  const handleResetToDefault = () => {
    if (window.confirm("Are you sure you want to reset all rules and compliance logs to the default rulebook? Any custom added sections will be deleted.")) {
      localStorage.removeItem("custom_rulebook_sections");
      localStorage.removeItem("rulebook_compliance_states");
      setRulebookData(RULEBOOK_SECTIONS);
      setComplianceState({
        "A1.1.1": "compliant",
        "A1.2.6": "compliant",
        "A2.3.1": "compliant",
        "A4.3.1": "compliant",
        "A4.8.1": "compliant",
        "A4.9.1": "compliant",
        "A6.5.3": "compliant",
        "T1.4.2": "compliant",
        "T2.2.1": "compliant",
        "T2.8.1": "compliant",
        "T4.8.7": "compliant",
        "T4.11.1": "compliant",
        "T6.1.6": "compliant",
        "T6.1.11": "compliant",
        "T8.2.1": "compliant",
        "T11.3.2": "compliant",
        "T11.6.1": "review",
        "T14.9.1": "review",
        "EV2.2.1": "compliant",
        "EV2.2.2": "compliant",
        "EV5.5.15": "compliant",
        "EV5.8.3": "compliant",
        "EV5.8.5": "review",
        "EV6.1.2": "compliant",
        "EV6.1.5": "compliant",
        "IN1.1.2": "compliant",
        "IN7.1.3": "compliant",
        "IN9.2.7": "review"
      });
    }
  };

  // Filter & Search logic
  const filteredSections = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    
    return rulebookData.map(cat => {
      // If category selected and not match, skip
      if (selectedCategory !== "all" && cat.id !== selectedCategory) {
        return null;
      }

      const matchedSubsections = cat.subsections.map(sub => {
        const matchesSubTitle = sub.title.toLowerCase().includes(q) || sub.description.toLowerCase().includes(q);
        
        const matchedRules = sub.rules.filter(rule => {
          return (
            rule.code.toLowerCase().includes(q) ||
            rule.text.toLowerCase().includes(q) ||
            (rule.complianceCheck && rule.complianceCheck.toLowerCase().includes(q))
          );
        });

        if (matchesSubTitle || matchedRules.length > 0) {
          return {
            ...sub,
            // If the subtitle matches but rules didn't, show all rules of this subsection. Otherwise show matched rules.
            rules: matchedRules.length > 0 ? matchedRules : sub.rules
          };
        }
        return null;
      }).filter((sub): sub is RuleSubSection => sub !== null);

      if (matchedSubsections.length > 0) {
        return {
          ...cat,
          subsections: matchedSubsections
        };
      }
      return null;
    }).filter((cat): cat is RuleCategory => cat !== null);
  }, [searchQuery, selectedCategory, rulebookData]);

  return (
    <div className="space-y-6 text-left">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" /> Formula Bharat 2027 Rulebook Assistant
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse official rules, track electric vehicle (EV) compliance, and verify driverless cup (DC) parameters.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowBuilder(!showBuilder)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-extrabold text-[10.5px] uppercase tracking-wider px-3.5 py-2 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showBuilder ? "Close Section Builder" : "Add Section / Rule"}</span>
          </button>

          <button
            onClick={handleResetToDefault}
            title="Reset to default rules configuration"
            className="text-[10.5px] font-bold text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-200 dark:hover:border-rose-950/40 transition-all font-mono"
          >
            RESET
          </button>
        </div>
      </div>

      {/* Dynamic Rulebook Section Builder form panel */}
      {showBuilder && (
        <div className="bg-slate-50 dark:bg-slate-950/40 border border-indigo-100/60 dark:border-indigo-900/40 rounded-xl p-5 shadow-inner space-y-4">
          <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Rulebook Section & Rule Builder</h3>
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500">SECTION-BY-SECTION ENGINE</span>
          </div>

          <form onSubmit={handleAddSectionSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Target Category Select */}
              <div className="space-y-1">
                <label className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Target Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-bold"
                >
                  <option value="admin">A: Administrative Regulations</option>
                  <option value="technical">T: General Technical Requirements</option>
                  <option value="electric">EV: Electric Vehicle Rules</option>
                  <option value="inspections">IN: Technical Inspections Flow</option>
                </select>
              </div>

              {/* Subsection Identifier Code */}
              <div className="space-y-1 col-span-1">
                <label className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Subsection ID (Unique Key)</label>
                <input
                  type="text"
                  placeholder="e.g. t_suspension"
                  value={formSubId}
                  onChange={(e) => setFormSubId(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                />
              </div>

              {/* Subsection Title */}
              <div className="space-y-1 col-span-1">
                <label className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Subsection Title / Code Header</label>
                <input
                  type="text"
                  placeholder="e.g. T3: Suspension Systems"
                  value={formSubTitle}
                  onChange={(e) => setFormSubTitle(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-bold"
                />
              </div>
            </div>

            {/* Subsection Description */}
            <div className="space-y-1">
              <label className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Description / Scope Overview</label>
              <input
                type="text"
                placeholder="Briefly describe the compliance scope or general requirements of this section."
                value={formSubDescription}
                onChange={(e) => setFormSubDescription(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
              />
            </div>

            {/* Rules Sub-list builder */}
            <div className="space-y-3.5 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Rules & Clauses in Subsection</span>
                <button
                  type="button"
                  onClick={handleAddRuleRow}
                  className="flex items-center gap-1 text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Rule Clause</span>
                </button>
              </div>

              {formRules.map((rule, index) => (
                <div key={index} className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-lg space-y-3 relative group/row">
                  <button
                    type="button"
                    onClick={() => handleRemoveRuleRow(index)}
                    disabled={formRules.length <= 1}
                    className="absolute top-2.5 right-2.5 text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 transition-colors disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                    {/* Rule Code input */}
                    <div className="sm:col-span-3 space-y-1">
                      <label className="text-[8.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Rule Code</label>
                      <input
                        type="text"
                        placeholder="e.g. T3.1.1"
                        value={rule.code}
                        onChange={(e) => handleRuleRowChange(index, "code", e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md py-1.5 px-2.5 text-[11px] text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                    </div>

                    {/* Rule Text input */}
                    <div className="sm:col-span-9 space-y-1">
                      <label className="text-[8.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Rule Clause Description Text</label>
                      <input
                        type="text"
                        placeholder="Specify the strict technical rule limits, measurements, or procedures exactly."
                        value={rule.text}
                        onChange={(e) => handleRuleRowChange(index, "text", e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md py-1.5 px-2.5 text-[11px] text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                      />
                    </div>
                  </div>

                  {/* Team Compliance Logs check */}
                  <div className="space-y-1">
                    <label className="text-[8.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Team E07 Compliance Log note (Optional)</label>
                    <input
                      type="text"
                      placeholder="Explain how our car E07 specifically complies with this rule (e.g., Finite Element Analysis details, component models)"
                      value={rule.complianceCheck || ""}
                      onChange={(e) => handleRuleRowChange(index, "complianceCheck", e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md py-1.5 px-2.5 text-[11px] text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  {/* Flags */}
                  <div className="flex gap-4 pt-1 text-[10px] font-bold text-slate-500">
                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rule.isFBUpdate || false}
                        onChange={(e) => handleRuleRowChange(index, "isFBUpdate", e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Is Formula Bharat Update? (Highlight green)</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rule.isDVUpdate || false}
                        onChange={(e) => handleRuleRowChange(index, "isDVUpdate", e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Is Driverless Cup Specific? (Highlight purple)</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {/* Error or Success feedback message */}
            {formFeedback && (
              <div className={`p-3 rounded-lg text-xs font-bold ${
                formFeedback.startsWith("Success") 
                  ? "bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-rose-700 dark:text-rose-400"
              }`}>
                {formFeedback}
              </div>
            )}

            {/* Form actions */}
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={handleResetBuilder}
                className="text-[10px] font-black text-slate-500 hover:text-slate-700 uppercase tracking-wider border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 transition-all"
              >
                Clear Fields
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-black text-[10px] uppercase tracking-wider px-5 py-2 rounded-lg transition-all shadow shadow-indigo-200 dark:shadow-none"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Publish Subsection</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid Dashboard: Points table + Search controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Search and Rule Explorer */}
        <div className="lg:col-span-8 space-y-6">
          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search input */}
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input 
                  type="text"
                  placeholder="Search by rule code (e.g., T6.1.6) or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border border-slate-200 dark:border-slate-800 text-xs rounded-lg pl-10 pr-4 py-2.5 w-full outline-none focus:border-indigo-500 dark:focus:border-indigo-400 transition-all font-medium"
                />
              </div>

              {/* Category Dropdown Filter */}
              <div className="w-full md:w-56 flex items-center gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                <Filter className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-transparent text-slate-700 dark:text-slate-300 text-xs font-bold w-full outline-none"
                >
                  <option value="all">All Rule Categories</option>
                  <option value="admin">A: Administrative Regulations</option>
                  <option value="technical">T: General Technical Requirements</option>
                  <option value="electric">EV: Electric Vehicle Rules</option>
                  <option value="inspections">IN: Technical Inspections Flow</option>
                </select>
              </div>
            </div>

            {/* Quick legend info matching PDF colors */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                FSG 2026 Core Rules
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                Formula Bharat (FB) Updates
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-purple-500 rounded-full" />
                Driverless Cup (DC) Specifics
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full" />
                Under Internal Review
              </span>
            </div>
          </div>

          {/* Rulebook content cards */}
          <div className="space-y-4">
            {filteredSections.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
                <HelpCircle className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto" />
                <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">No rules match your search</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Try searching for other keywords like "Brake", "Chassis", "IMD", or "ASMS".</p>
              </div>
            ) : (
              filteredSections.map(cat => (
                <div key={cat?.id} className="space-y-3">
                  {/* Category Header */}
                  <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-slate-950/40 px-4 py-2 rounded-lg border border-slate-100 dark:border-slate-850">
                    <span className="font-mono text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">{cat?.title}</span>
                  </div>

                  {/* Subsections list */}
                  <div className="space-y-3 pl-1">
                    {cat?.subsections.map(sub => {
                      const isExpanded = !!expandedSections[sub.id];
                      return (
                        <div key={sub.id} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                          {/* Subsection header bar */}
                          <button 
                            onClick={() => toggleSection(sub.id)}
                            className="w-full flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-950/10 hover:bg-slate-50 dark:hover:bg-slate-950/30 transition-colors text-left"
                          >
                            <div className="space-y-1">
                              <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-tight">{sub.title}</h3>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{sub.description}</p>
                            </div>
                            <div>
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                          </button>

                          {/* Rule Clauses list */}
                          {isExpanded && (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 p-2 space-y-3 bg-white dark:bg-slate-900">
                              {sub.rules.map(rule => {
                                const compliance = complianceState[rule.code] || "none";
                                return (
                                  <div key={rule.code} className="p-3 space-y-2 hover:bg-slate-50/40 dark:hover:bg-slate-950/30 rounded-lg transition-colors">
                                    <div className="flex flex-col sm:flex-row md:items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-black font-mono px-2 py-0.5 rounded border ${
                                          rule.isDVUpdate 
                                            ? "bg-purple-100 dark:bg-purple-950/40 text-purple-800 dark:text-purple-400 border-purple-200 dark:border-purple-900/40" 
                                            : rule.isFBUpdate 
                                            ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40"
                                            : "bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400 border-blue-100 dark:border-blue-900/40"
                                        }`}>
                                          {rule.code}
                                        </span>
                                        {rule.isFBUpdate && (
                                          <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-450 text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border border-emerald-100 dark:border-emerald-900/40">
                                            FB2027 update
                                          </span>
                                        )}
                                        {rule.isDVUpdate && (
                                          <span className="bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-450 text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border border-purple-100 dark:border-purple-900/40">
                                            DV Specific Addition
                                          </span>
                                        )}
                                      </div>

                                      {/* Interactive Compliance Tracker Badge */}
                                      <button 
                                        onClick={() => handleComplianceToggle(rule.code)}
                                        className={`self-start text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                                          compliance === "compliant"
                                            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400"
                                            : compliance === "review"
                                            ? "bg-amber-50 dark:bg-amber-950/30 border-yellow-200 dark:border-yellow-900/40 text-amber-700 dark:text-amber-450"
                                            : "bg-slate-50 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400"
                                        }`}
                                      >
                                        <CheckSquare className="w-3.5 h-3.5" />
                                        <span>
                                          {compliance === "compliant" ? "Compliant" : compliance === "review" ? "Needs Review" : "No Log"}
                                        </span>
                                      </button>
                                    </div>

                                    {/* Rule text */}
                                    <p className="text-[11.5px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium pl-1">
                                      {rule.text}
                                    </p>

                                    {/* Team custom compliance notes / checks if any */}
                                    {rule.complianceCheck && (
                                      <div className="bg-slate-50/80 dark:bg-slate-950/30 border border-slate-200/50 dark:border-slate-800 p-2.5 rounded-lg flex items-start gap-2 shadow-inner">
                                        <Info className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5" />
                                        <div className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
                                          <span className="font-bold text-slate-600 dark:text-slate-300 block uppercase tracking-wide text-[9px] mb-0.5">E07 Technical Compliance Log:</span>
                                          {rule.complianceCheck}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Point Tables & Technical Checklist */}
        <div className="lg:col-span-4 space-y-6">
          {/* Maximum Points Breakdowns */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">ScoreTable 3: Points Breakdowns</h3>
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            </div>

            <div className="overflow-hidden border border-slate-100 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left border-collapse text-[10.5px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-500">
                    <th className="p-2.5">Event</th>
                    <th className="p-2.5 text-center">CV & EV</th>
                    <th className="p-2.5 text-center">DC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-400">
                  {POINTS_TABLE.categories.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="p-2.5 font-medium">{row.event}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-slate-800 dark:text-slate-200">{row.pointsCV_EV}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-slate-800 dark:text-slate-200">{row.pointsDC}</td>
                    </tr>
                  ))}
                  <tr className="bg-indigo-50/50 dark:bg-indigo-950/20 font-bold border-t-2 border-indigo-100 dark:border-indigo-900 text-indigo-950 dark:text-indigo-400">
                    <td className="p-2.5">Overall Maximum</td>
                    <td className="p-2.5 text-center font-mono font-extrabold">{POINTS_TABLE.totalCV_EV}</td>
                    <td className="p-2.5 text-center font-mono font-extrabold">{POINTS_TABLE.totalDC}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Compliance checklist block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
              <span>Quick Technical Checklist</span>
              <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </h3>

            <div className="space-y-3.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 pl-1">
              <div className="flex items-start gap-2.5">
                <div className="w-4.5 h-4.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">✓</div>
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">Brake System Plausibility (BSPD)</span>
                  <span className="text-slate-400 dark:text-slate-500">Trigger set at brake pressure &le; 30 bar.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4.5 h-4.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">✓</div>
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">Mechanical 4-Wheel Lockup</span>
                  <span className="text-slate-400 dark:text-slate-500">Tested and validated in direct straight runs.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4.5 h-4.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">✓</div>
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">ASMS Mounting Circle Blue</span>
                  <span className="text-slate-400 dark:text-slate-500">Mounted circular design of &le; 50mm diameter.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-4.5 h-4.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">✓</div>
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">Firewall Composite Insulation</span>
                  <span className="text-slate-400 dark:text-slate-500">Composite layered aluminum sheet setup.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
