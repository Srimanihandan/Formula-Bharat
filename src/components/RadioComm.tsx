import { useState, useEffect } from "react";
import { RadioMessage } from "../types";
import { Mic, Radio, Play, Pause, Square } from "lucide-react";

interface RadioCommProps {
  radioMessages: RadioMessage[];
  onSendMessage: (text: string) => void;
}

export default function RadioComm({ radioMessages, onSendMessage }: RadioCommProps) {
  const [activePlayId, setActivePlayId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordText, setRecordText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Playback timer simulation
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (activePlayId) {
      timeout = setTimeout(() => {
        setActivePlayId(null);
      }, 4000); // simulate 4s audio
    }
    return () => clearTimeout(timeout);
  }, [activePlayId]);

  const handleTogglePlay = (id: string) => {
    if (activePlayId === id) {
      setActivePlayId(null);
    } else {
      setActivePlayId(id);
    }
  };

  const handlePushToTalk = () => {
    if (isRecording) {
      // Finish recording, send simulated crew radio
      setIsRecording(false);
      setIsSpeaking(false);
      const textToSend = recordText.trim() || "Copy that pit wall, picking up pace in sector 2.";
      onSendMessage(textToSend);
      setRecordText("");
    } else {
      // Start recording
      setIsRecording(true);
      setIsSpeaking(true);
      const randomTexts = [
        "Car is handling well, looking to optimize apex on turn 13.",
        "Box this lap? Tires are starting to feel slightly greasy.",
        "Roger pit wall, backing off throttle to manage motor temp.",
        "Traction control mapping feels aggressive on sector 2 exit.",
      ];
      const randomText = randomTexts[Math.floor(Math.random() * randomTexts.length)];
      setRecordText(randomText);
    }
  };

  return (
    <div 
      id="radio-comm-panel" 
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between h-full relative group hover:border-blue-300/30 dark:hover:border-blue-800 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">RADIO COMMUNICATION</h3>
          <span className="text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 animate-pulse">
            🔴 LIVE
          </span>
        </div>
      </div>

      {/* Voice visualizer (animates when anything is playing or speaking) */}
      <div className="h-12 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-lg p-2.5 mt-3 flex items-center justify-between shadow-inner">
        <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase font-mono tracking-widest">
          {activePlayId ? "PLAYING AUDIO CHANNEL" : isSpeaking ? "DRIVER TRANSMITTING" : "PIT CHANNEL MONITOR"}
        </span>
        
        {/* Animated bouncing audio bars */}
        <div className="flex items-end gap-[3px] h-6">
          {Array.from({ length: 14 }).map((_, i) => {
            const isBroadcasting = activePlayId || isSpeaking;
            const randomHeight = isBroadcasting ? `${20 + Math.random() * 80}%` : "15%";
            const duration = 0.5 + Math.random() * 0.4;
            
            return (
              <div 
                key={i} 
                className={`w-[3px] rounded-full transition-all duration-300 ${
                  isSpeaking 
                    ? "bg-blue-600 dark:bg-blue-500" 
                    : activePlayId 
                      ? "bg-emerald-500 dark:bg-emerald-400" 
                      : "bg-slate-200 dark:bg-slate-800"
                }`}
                style={{ 
                  height: randomHeight,
                  animation: isBroadcasting ? `bounce ${duration}s ease-in-out infinite alternate` : "none" 
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Transcript Log list */}
      <div className="flex-1 space-y-2 mt-4 max-h-[140px] overflow-y-auto pr-1">
        {radioMessages.map((msg) => {
          const isPlaying = activePlayId === msg.id;
          return (
            <div 
              key={msg.id} 
              className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs transition-all ${
                isPlaying 
                  ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20" 
                  : "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/30"
              }`}
            >
              {/* Sender Icon */}
              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 overflow-hidden flex items-center justify-center shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-400 dark:text-slate-500">
                  <path d="M50 45 C58 45 64 39 64 31 C64 23 58 17 50 17 C42 17 36 23 36 31 C36 39 42 45 50 45 Z M50 53 C34 53 18 61 18 73 L18 83 L82 83 L82 73 C82 61 66 53 50 53 Z" fill="currentColor"/>
                </svg>
              </div>

              {/* Message text */}
              <div className="flex-1 text-left leading-tight">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">{msg.sender}</span>
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">{msg.timestamp}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] mt-0.5">{msg.text}</p>
                {msg.audioDuration && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <button 
                      onClick={() => handleTogglePlay(msg.id)}
                      className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 dark:bg-emerald-500 text-white hover:bg-emerald-500 dark:hover:bg-emerald-450 transition-all shadow"
                    >
                      {isPlaying ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current ml-0.5" />}
                    </button>
                    <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 font-sans">VOICE RECORDING ({msg.audioDuration})</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mic Trigger / Push to talk button */}
      <div className="mt-4">
        <button
          onClick={handlePushToTalk}
          className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl text-xs font-black tracking-widest transition-all duration-200 shadow-sm hover:shadow-md ${
            isRecording 
              ? "bg-blue-600 dark:bg-blue-500 text-white animate-pulse shadow-blue-200 dark:shadow-none scale-[0.98]" 
              : "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 hover:bg-blue-100/80 dark:hover:bg-blue-950/50"
          }`}
        >
          <Mic className={`w-4 h-4 ${isRecording ? "text-white" : "text-blue-600 dark:text-blue-400"}`} />
          <span>{isRecording ? "RELEASE TO SEND" : "PUSH TO TALK"}</span>
        </button>

        {isRecording && (
          <p className="text-[9px] text-blue-600 dark:text-blue-400 font-bold mt-1.5 text-center animate-pulse">
            TRANSMITTING: "{recordText}"
          </p>
        )}
      </div>
    </div>
  );
}
