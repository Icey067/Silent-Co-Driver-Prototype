import React from 'react';
import { Compass, AlertTriangle, Radio, ShieldCheck, Target, Zap } from 'lucide-react';
import { getStressColor } from '../utils/colors';

interface Props {
  category?: string;
  actionableInsight?: string;
  tacticalIntent?: string;
  stressScore?: number;
}

const TacticalDirectiveCard: React.FC<Props> = ({
  category = 'Information',
  actionableInsight = 'Awaiting telemetry & radio feed…',
  tacticalIntent = 'Maintain track position',
  stressScore = 0,
}) => {
  const score = Number(stressScore) || 0;
  const stressColor = getStressColor(score);
  const isCritical = score >= 7;

  const priority = isCritical
    ? { label: 'P1 · Critical', cls: 'border-red-500/40 bg-red-500/10 text-red-300' }
    : score >= 4
      ? { label: 'P2 · Elevated', cls: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300' }
      : { label: 'P3 · Nominal', cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' };

  return (
    <div className="console-card p-5 flex flex-col justify-between overflow-hidden group transition-colors duration-300 hover:border-white/20 flex-none">
      {/* ambient glow tinted by driver state */}
      <div
        className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: stressColor }}
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-none transition-colors duration-500" style={{ color: stressColor }}>
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-mono font-bold tracking-widest text-white/90 uppercase truncate">
              Tactical Directive
            </h3>
            <span className="text-[10px] font-mono text-white/40 uppercase">AI Pit-Wall Advisory</span>
          </div>
        </div>

        <span className={`px-2.5 py-1 text-[9px] font-mono font-semibold rounded-full border uppercase tracking-wider whitespace-nowrap ${priority.cls}`}>
          {priority.label}
        </span>
      </div>

      {/* Directive body */}
      <div className="space-y-3">
        <div>
          <div className="text-[10px] uppercase font-mono text-white/40 tracking-wider flex items-center gap-1.5 mb-1">
            <Radio className="w-3 h-3 text-lime-400" /> Recommended Action
          </div>
          <p className="text-sm font-medium text-white/95 leading-relaxed bg-white/[0.04] p-3 rounded-xl border border-white/10 animate-fade-up" key={actionableInsight}>
            {actionableInsight || 'No active directive. Driver telemetry within nominal bounds.'}
          </p>
        </div>

        <div>
          <div className="text-[10px] uppercase font-mono text-white/40 tracking-wider flex items-center gap-1.5 mb-1">
            <Target className="w-3 h-3 text-cyan-400" /> Tactical Intent
          </div>
          <div className="text-xs font-mono text-cyan-200 bg-cyan-500/[0.07] border border-cyan-500/25 p-2.5 rounded-lg flex items-center justify-between gap-2">
            <span className="min-w-0">{tacticalIntent || 'Hold delta pace'}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          </div>
        </div>

        {category && (
          <div className="flex items-center gap-2 text-[10px] font-mono text-white/50 uppercase tracking-wider">
            <Zap className="w-3 h-3 text-lime-400/80" />
            Feedback class:
            <span className="px-2 py-0.5 rounded-full border border-lime-400/30 bg-lime-400/10 text-lime-300">
              {category}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/40">
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 transition-colors duration-500" style={{ color: stressColor }} />
          <span>
            Stress Index:{' '}
            <span className="font-bold text-white/85 tabular-nums">{score}/10</span>
          </span>
        </div>
        <span className={isCritical ? 'text-red-400/90 uppercase animate-pulse-glow' : 'text-lime-400/70 uppercase'}>
          {isCritical ? 'Priority Escalation' : 'Telemetry Synchronized'}
        </span>
      </div>
    </div>
  );
};

export default TacticalDirectiveCard;
