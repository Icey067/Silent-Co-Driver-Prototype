import React from 'react';
import { getStressColor } from '../utils/colors';

interface LogEntry {
  transcript: string;
  stress_score: number;
  actionable_insight: string;
  lap: number;
  mood?: string;
  status?: string;
}

interface Props {
  logs: LogEntry[];
}

const RadioIncidentLog: React.FC<Props> = ({ logs }) => {
  return (
    <div className="relative bg-black/60 border border-white/10 rounded-2xl flex flex-col overflow-hidden backdrop-blur-xl h-full w-full flex-none font-mono">
      <div className="px-6 py-3 border-b border-white/10 flex-none bg-black/40 flex items-center gap-2">
         <div className="flex gap-1.5">
           <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
           <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
           <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
         </div>
         <h2 className="text-[10px] uppercase text-white/50 tracking-[0.2em] ml-2">Session Ticker (Pit-Wall Log)</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar flex flex-col-reverse">
        <div className="flex flex-col gap-1">
          {logs.length === 0 ? (
            <p className="text-xs text-white/30 text-center mt-10">No radio events logged. Waiting for input...</p>
          ) : (
            logs.map((log, idx) => {
              const color = getStressColor(log.stress_score);
              const statusStr = (log.mood || log.status || 'CALM').toUpperCase();
              return (
                <div key={idx} className="flex items-start gap-3 hover:bg-white/5 p-1 rounded transition-colors text-xs">
                  <span className="text-white/40 flex-none w-16">[LAP {log.lap || '--'}]</span>
                  <span className="flex-none font-bold" style={{ color }}>- MOOD: {statusStr} -</span>
                  <span className="text-white/70 italic break-words min-w-0">"{log.transcript}"</span>
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export default RadioIncidentLog;
