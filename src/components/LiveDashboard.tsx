import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Activity, Download, Radio } from 'lucide-react';
import UnifiedDriverPanel from './UnifiedDriverPanel';
import TelemetryChart from './TelemetryChart';
import TacticalDirectiveCard from './TacticalDirectiveCard';
import RadioIncidentLog from './RadioIncidentLog';
import UserProfileDropdown from './UserProfileDropdown';
import { logout } from '../lib/firebase';
import { getStressColor, getStressLevel } from '../utils/colors';

interface LiveDashboardProps {
  analysisResult: any;
  radioHistory: any[];
  onAnalysisResult: (result: any) => void;
  isDemo?: boolean;
  onExit?: () => void;
  onNavigate?: (page: string) => void;
}

const LiveDashboard: React.FC<LiveDashboardProps> = ({
  analysisResult,
  radioHistory,
  onAnalysisResult,
  isDemo = false,
  onExit,
  onNavigate
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsWrapRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const stressScore = Number(analysisResult?.stress_score ?? 0) || 0;
  const stressColor = getStressColor(stressScore);
  const stressLevel = getStressLevel(stressScore);
  // 0–100% position of the calibrator needle (score clamped to the 0–10 scale)
  const meterPct = Math.max(0, Math.min(10, stressScore)) * 10;

  const exportReport = () => {
    if (!analysisResult || !analysisResult.transcript) return;
    const content = `SILENT CO-DRIVER: SESSION EXPORT
================================

Status: ${analysisResult.status || 'Standby'}
Stress Score: ${stressScore}/10 (${stressLevel})
Confidence: ${analysisResult.confidence_score || 0}%

-- TRANSCRIPT --
${analysisResult.transcript}

-- INSIGHTS --
Category: ${analysisResult.driver_feedback_category || 'N/A'}
Insight: ${analysisResult.actionable_insight || 'N/A'}
Intent: ${analysisResult.tactical_intent || 'N/A'}

-- LAP TELEMETRY (Last 15) --
${radioHistory.map(h => `Lap ${h.lap}: Status=${h.status}, Stress=${h.stress_score}, Transcript="${h.transcript}"`).join('\n')}
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `session-report-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExit = async () => {
    if (!isDemo) {
      try {
        await logout();
      } catch (err) {
        console.error("Failed to log out", err);
      }
    }
    if (onExit) onExit();
  };

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline();

      if (headerRef.current) {
        tl.fromTo(
          headerRef.current,
          { y: 32, opacity: 0 },
          { y: 0, opacity: 1, ease: 'power2.out', duration: 0.8 },
          0.2
        );
      }

      if (cardsWrapRef.current) {
        tl.fromTo(
          cardsWrapRef.current,
          {
            y: 60,
            opacity: 0.1,
            rotateX: 6,
            transformPerspective: 1200,
          },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            ease: 'power3.out',
            duration: 1,
          },
          0.35
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen max-h-screen bg-carbon-950 overflow-hidden flex flex-col pt-[72px] pb-5 px-4 md:px-8 lg:px-12"
      style={{ perspective: '1200px' }}
    >
      {/* ── Console Top Bar ── */}
      <div className="absolute top-0 left-0 w-full px-4 md:px-8 lg:px-12 h-[56px] flex justify-between items-center z-50 border-b border-white/5 bg-carbon-950/70 backdrop-blur-md">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-lime-400/10 border border-lime-400/30 flex items-center justify-center flex-none">
            <Activity className="w-4 h-4 text-lime-400" />
          </div>
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-display font-bold tracking-widest uppercase text-xs text-white truncate">
              Silent Co-Driver
            </span>
            <span className="text-[9px] font-mono text-lime-400/70 tracking-[0.25em] uppercase hidden sm:block">
              Pit-Wall OS · v2
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          {/* Session clock */}
          <div className="hidden lg:flex items-center gap-2 font-mono text-[10px] text-white/50 border border-white/10 rounded-full px-3 py-1.5 bg-white/[0.03]">
            <Radio className="w-3 h-3 text-white/40" />
            <span>CH-{isDemo ? 'DEMO' : '01'} · TEAM RADIO</span>
          </div>

          <button
            onClick={exportReport}
            disabled={!analysisResult?.transcript}
            title={analysisResult?.transcript ? 'Export session report' : 'Analyze a clip first'}
            className="flex items-center gap-2 border border-white/10 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 hover:border-white/20 transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            <Download className="w-3.5 h-3.5 text-white/80" />
            <span className="hidden sm:inline text-[10px] uppercase tracking-[0.2em] text-white/80 font-mono">
              Export
            </span>
          </button>

          <UserProfileDropdown onLogout={handleExit} isDemo={isDemo} onNavigate={onNavigate} />
        </div>
      </div>

      {/* ── Ambient backdrop: stress-tinted glow + faint telemetry grid ── */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-[140px] opacity-[0.13] transition-colors duration-1000"
          style={{ backgroundColor: stressColor }}
        />
        <div className="absolute inset-0 bg-grid-faint bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="relative z-10 max-w-[1800px] mx-auto w-full flex flex-col h-full min-h-0">
        {/* ── Header: title + baseline calibrator + feed badge ── */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-4 pb-4 border-b border-white/10 will-change-transform flex-none"
        >
          <div>
            <p className="label-kicker mb-1.5">Race Engineer Console</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white/95 leading-none">
              Live Dashboard
            </h2>
          </div>

          {/* Driver Baseline Stress Calibrator */}
          <div className="w-full max-w-xs md:w-72 md:mx-auto">
            <div className="glass-badge rounded-xl px-4 py-2.5">
              <div className="flex items-center justify-between mb-2">
                <span className="label-kicker !tracking-[0.2em]">Baseline Calibrator</span>
                <span
                  className="text-[9px] font-mono font-bold uppercase tracking-widest transition-colors duration-500"
                  style={{ color: stressColor }}
                >
                  {stressLevel}
                </span>
              </div>
              <div className="relative h-1.5 rounded-full bg-black/60 border border-white/5">
                {/* zones */}
                <div className="absolute inset-y-0 left-0 w-[40%] bg-emerald-500/25 rounded-l-full" />
                <div className="absolute inset-y-0 left-[40%] w-[30%] bg-yellow-500/25" />
                <div className="absolute inset-y-0 left-[70%] w-[30%] bg-red-500/25 rounded-r-full" />
                {/* fill + needle */}
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${meterPct}%`, backgroundColor: stressColor }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] transition-all duration-700 ease-out"
                  style={{ left: `${meterPct}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[8px] font-mono text-white/30 uppercase tracking-widest">
                <span>Resting</span>
                <span className="text-white/60 tabular-nums">{stressScore.toFixed(1)} / 10</span>
                <span>Aggressive</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-2 md:mt-0">
            <div className="flex items-center gap-2 border border-white/10 px-3.5 py-2 rounded-lg bg-carbon-900/60 backdrop-blur-sm overflow-hidden relative">
              <span className={`w-1.5 h-1.5 rounded-full ${isDemo ? 'bg-yellow-400' : 'bg-red-500'} animate-pulse`} />
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/80 font-mono whitespace-nowrap">
                {isDemo ? 'Demo' : 'Live Feed'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Console grid ── */}
        <div
          ref={cardsWrapRef}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-0 will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* left column — driver state + directive */}
          <div className="lg:col-span-1 flex flex-col gap-5 h-full min-h-0">
            <UnifiedDriverPanel
              status={analysisResult.mood || analysisResult.status}
              stressScore={analysisResult.stress_score}
              transcript={analysisResult.transcript}
              confidenceScore={analysisResult.confidence_score}
              mechanicalKeywords={analysisResult.mechanical_keywords}
              stressKeywords={analysisResult.stress_keywords}
              actionableInsight={analysisResult.actionable_insight}
              recommendedResponse={analysisResult.recommended_response}
              onAnalysisResult={onAnalysisResult}
              isDemo={isDemo}
            />

            <TacticalDirectiveCard
              category={analysisResult.driver_feedback_category}
              actionableInsight={analysisResult.actionable_insight}
              tacticalIntent={analysisResult.tactical_intent}
              stressScore={analysisResult.stress_score}
            />
          </div>

          {/* right column — telemetry chart + session log */}
          <div className="lg:col-span-2 flex flex-col gap-5 h-full min-h-0">
            <div className="flex-1 min-h-0">
              <TelemetryChart stressScore={analysisResult.stress_score} />
            </div>
            <div className="flex-none h-56 md:h-64 flex flex-col">
              <RadioIncidentLog logs={radioHistory} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveDashboard;
