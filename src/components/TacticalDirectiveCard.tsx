import React from 'react';
import { Compass, AlertTriangle, Radio, ShieldCheck, Target } from 'lucide-react';
import { getStressColor } from '../utils/colors';

interface Props {
  category?: string;
  actionableInsight?: string;
  tacticalIntent?: string;
  stressScore?: number;
}

const TacticalDirectiveCard: React.FC<Props> = ({
  category = 'Information',
  actionableInsight = 'Awaiting telemetry & radio feed...',
  tacticalIntent = 'Maintain track position',
  stressScore = 0,
}) => {
  const stressColor = getStressColor(stressScore);

  return (
    <div className="relative bg-black/60 border border-white/10 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between overflow-hidden shadow-2xl group transition-all duration-300 hover:border-white/20">
      {/* Background ambient glow */}
      <div
        className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500"
        style={{ backgroundColor: stressColor }}
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white"
            style={{ color: stressColor }}
          >
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-mono font-bold tracking-widest text-white/90 uppercase">
              Tactical Directive
            </h3>
            <span className="text-[10px] font-mono text-white/40 uppercase">
              AI Pit-Wall Advisory
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {category && (
            <span className="px-2.5 py-1 text-[10px] font-mono font-semibold rounded-full border border-lime-400/30 bg-lime-400/10 text-lime-300 uppercase tracking-wider">
              {category}
            </span>
          )}
        </div>
      </div>

      {/* Main Actionable Insight */}
      <div className="space-y-3">
        <div>
          <div className="text-[10px] uppercase font-mono text-white/40 tracking-wider flex items-center gap-1.5 mb-1">
            <Radio className="w-3 h-3 text-lime-400" /> Recommended Action
          </div>
          <p className="text-sm font-medium text-white/95 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/10">
            {actionableInsight || 'No active directive. Driver telemetry within nominal bounds.'}
          </p>
        </div>

        {/* Tactical Intent */}
        <div>
          <div className="text-[10px] uppercase font-mono text-white/40 tracking-wider flex items-center gap-1.5 mb-1">
            <Target className="w-3 h-3 text-cyan-400" /> Tactical Intent
          </div>
          <div className="text-xs font-mono text-cyan-300 bg-cyan-950/30 border border-cyan-500/20 p-2.5 rounded-lg flex items-center justify-between">
            <span>{tacticalIntent || 'Hold delta pace'}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 ml-2" />
          </div>
        </div>
      </div>

      {/* Footer Status */}
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/40">
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3" style={{ color: stressColor }} />
          <span>Stress Index: <span className="font-bold text-white/80">{stressScore}/10</span></span>
        </div>
        <span className="text-lime-400/80 uppercase">Telemetry Synchronized</span>
      </div>
    </div>
  );
};

export default TacticalDirectiveCard;
