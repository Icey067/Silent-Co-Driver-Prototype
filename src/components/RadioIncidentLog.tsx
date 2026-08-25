import React from 'react';
import { Radio } from 'lucide-react';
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
    <div className="console-card flex flex-col overflow-hidden h-full w-full flex-none">
      {/* header */}
      <div className="px-5 py-2.5 border-b border-white/10 flex-none bg-black/30 flex items-center gap-3">
        <div className="w-6 h-6 rounded-md bg-white/5 border border-white/10 flex items-center justify-center">
          <Radio className="w-3 h-3 text-lime-400/80" />
        </div>
        <h2 className="text-[10px] uppercase text-white/60 tracking-[0.25em] font-mono font-medium">
          Session Ticker
        </h2>
        <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest hidden sm:inline">
          · Pit-Wall Log
        </span>
        {logs.length > 0 && (
          <span className="ml-auto text-[9px] font-mono text-lime-400/80 border border-lime-400/25 bg-lime-400/10 rounded-full px-2 py-0.5 tabular-nums">
            {logs.length} event{logs.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {/* feed — column-reverse keeps the newest entry docked to the bottom like a real radio console */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 flex flex-col-reverse">
        <div className="flex flex-col gap-1">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <Radio className="w-5 h-5 text-white/20" />
              <p className="text-xs text-white/30 font-mono">No radio events logged. Waiting for input…</p>
            </div>
          ) : (
            logs.map((log, idx) => {
              const color = getStressColor(log.stress_score);
              const statusStr = (log.mood || log.status || 'CALM').toUpperCase();
              const barPct = Math.max(4, Math.min(100, (Number(log.stress_score) || 0) * 10));
              return (
                <div
                  key={idx}
                  className="group flex items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-white/[0.04] transition-colors animate-fade-up"
                >
                  <span className="text-[10px] text-white/35 font-mono flex-none w-14 pt-px tabular-nums">
                    L{String(log.lap ?? '--').padStart(2, '0')}
                  </span>

                  {/* stress meter */}
                  <span className="flex-none w-1 self-stretch rounded-full bg-white/5 overflow-hidden flex flex-col justify-end mt-0.5 mb-0.5">
                    <span
                      className="w-full rounded-full transition-all duration-500"
                      style={{ height: `${barPct}%`, backgroundColor: color }}
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[9px] font-bold font-mono uppercase tracking-widest px-1.5 py-px rounded"
                        style={{ color, backgroundColor: `${color}1f` }}
                      >
                        {statusStr}
                      </span>
                      <span className="text-[9px] font-mono text-white/30 tabular-nums">
                        S:{Number(log.stress_score).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-white/70 italic break-words mt-0.5 leading-relaxed">
                      “{log.transcript}”
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default RadioIncidentLog;
