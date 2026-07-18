import { useState, useRef, useEffect, FormEvent } from "react";
import { ChatMessage, TelemetryState } from "../types";
import { Bot, Send, Sparkles, AlertCircle } from "lucide-react";

interface AiEngineerProps {
  telemetry: TelemetryState;
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  isPending: boolean;
  error: string | null;
}

export default function AiEngineer({ 
  telemetry, 
  chatHistory, 
  onSendMessage, 
  isPending, 
  error 
}: AiEngineerProps) {
  const [inputText, setInputText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isPending]);

  const handleSend = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isPending) return;
    
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const quickPrompts = [
    "Analyze telemetry anomalies",
    "EV Accumulator Rules check",
    "Turn 13 braking advice",
    "Brake test procedure"
  ];

  return (
    <div 
      id="ai-race-engineer-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col h-full relative group hover:border-blue-300/30 dark:hover:border-blue-850 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <div>
            <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">AI RACE ENGINEER</h3>
            <p className="text-[9px] text-blue-600 dark:text-blue-400 font-bold tracking-widest uppercase mt-0.5">Powered by Gemini AI</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[9px] font-extrabold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/40">
          <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          <span>CONTEXT GROUNDED</span>
        </div>
      </div>

      {/* Main Chat Scroll Container */}
      <div className="flex-1 overflow-y-auto my-3 space-y-3 pr-1 text-xs min-h-[160px]">
        {/* Default / Core Advice panel mirroring the image exactly */}
        {chatHistory.length === 0 && (
          <div className="space-y-3">
            {/* Advice Bubble 1 */}
            <div className="bg-amber-50 dark:bg-amber-950/20 border-l-2 border-amber-500 rounded-r-lg p-3 text-left">
              <span className="text-[8px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest">Active Thermal Advice</span>
              <p className="text-slate-600 dark:text-slate-400 text-[10.5px] mt-1 font-medium leading-relaxed">
                Track temperature is increasing. Consider managing tire temperatures in the next 2 laps to prevent excessive wear on the rear axle.
              </p>
            </div>

            {/* Suggested Action Bubble 2 */}
            <div className="bg-blue-50/50 dark:bg-blue-950/20 border-l-2 border-blue-500 rounded-r-lg p-3 text-left">
              <span className="text-[8px] font-black text-blue-700 dark:text-blue-400 uppercase tracking-widest">Suggested Action</span>
              <p className="text-slate-600 dark:text-slate-400 text-[10.5px] mt-1 font-medium leading-relaxed">
                Reduce brake pressure by <span className="text-blue-600 dark:text-blue-400 font-bold">2%</span> and shift early throttle application in corner 5 to maximize traction out of the slow sweep.
              </p>
            </div>
            
            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold text-center uppercase tracking-widest py-1">
              Ask about telemetry, rulebooks, mechanical guidelines
            </p>
          </div>
        )}

        {/* Chat History */}
        {chatHistory.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col max-w-[85%] rounded-xl p-3 text-left leading-relaxed ${
              msg.role === "user" 
                ? "bg-blue-600 text-white ml-auto shadow-sm" 
                : "bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 mr-auto border border-slate-100 dark:border-slate-850"
            }`}
          >
            <span className="text-[8px] font-black uppercase tracking-wider opacity-60">
              {msg.role === "user" ? "Team Lead (Arjun R.)" : "AI Race Engineer"}
            </span>
            <p className="text-[10.5px] font-medium mt-1 whitespace-pre-wrap">{msg.content}</p>
            <span className="text-[8px] opacity-40 font-mono mt-1.5 text-right block">{msg.timestamp}</span>
          </div>
        ))}

        {/* Pending state loader */}
        {isPending && (
          <div className="bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 rounded-xl p-3 mr-auto max-w-[85%] text-left flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-500 animate-[bounce_0.6s_infinite]" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-500 animate-[bounce_0.6s_infinite_0.2s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-500 animate-[bounce_0.6s_infinite_0.4s]" />
            </div>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Analyzing Live Telemetry...</span>
          </div>
        )}

        {/* Error Notice */}
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 p-3 rounded-lg text-rose-600 dark:text-rose-400 flex gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-bold text-[10px] uppercase text-rose-800 dark:text-rose-300">Telemetry Relay Error</p>
              <p className="text-[9.5px] mt-0.5 text-rose-600 dark:text-rose-400">{error}</p>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Prompts Row */}
      {chatHistory.length === 0 && (
        <div className="flex flex-wrap gap-1.5 pb-2 shrink-0 justify-start">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(qp)}
              className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750 px-2.5 py-1 rounded-full transition-all"
            >
              {qp}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input Field form */}
      <form onSubmit={handleSend} className="flex gap-2 shrink-0">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask AI Race Engineer..."
          disabled={isPending}
          className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-lg py-2 px-3 text-[10.5px] text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isPending}
          className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white p-2 rounded-lg transition-all shadow-md disabled:opacity-40 shrink-0"
        >
          <Send className="w-3.5 h-3.5 fill-current" />
        </button>
      </form>
    </div>
  );
}
