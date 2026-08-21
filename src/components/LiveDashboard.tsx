import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import UnifiedDriverPanel from './UnifiedDriverPanel';
import TelemetryChart from './TelemetryChart';
import TacticalDirectiveCard from './TacticalDirectiveCard';
import RadioIncidentLog from './RadioIncidentLog';
import UserProfileDropdown from './UserProfileDropdown';
import { Download } from 'lucide-react';
import { logout } from '../lib/firebase';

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

  const exportReport = () => {
    if (!analysisResult || !analysisResult.transcript) {
      alert("No data to export yet. Please analyze an audio file first.");
      return;
    }
    const content = `SILENT CO-DRIVER: SESSION EXPORT
================================

Status: ${analysisResult.status || 'Standby'}
Stress Score: ${analysisResult.stress_score || 0}/10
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
    link.download = `session-report-${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

      // 1. slide the header up and fade it in
      if (headerRef.current) {
        tl.fromTo(
          headerRef.current,
          {
            y: 50,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            duration: 1,
          },
          0.3
        );
      }

      // 3. tilt the dashboard cards into view
      if (cardsWrapRef.current) {
        tl.fromTo(
          cardsWrapRef.current,
          {
            y: 100,
            scale: 0.92,
            opacity: 0.1,
            rotateX: 12,
            transformPerspective: 1200,
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            rotateX: 0,
            ease: 'power3.out',
            duration: 1.2,
          },
          0.5
        );
      }
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardsWrapRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      gsap.to(cardsWrapRef.current, {
        rotateY: x * 1.5,
        rotateX: y * -1.5,
        duration: 1.5,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen max-h-screen bg-black overflow-hidden flex flex-col pt-20 pb-6 px-6 md:px-12"
      style={{ perspective: '1200px' }}
    >
      {/* Dashboard Top Navbar */}
      <div className="absolute top-0 left-0 w-full px-6 md:px-12 py-3 flex justify-end items-center z-50 border-b border-white/5 bg-black/40 backdrop-blur-md pointer-events-auto">
        <UserProfileDropdown onLogout={handleExit} isDemo={isDemo} onNavigate={onNavigate} />
      </div>

      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <div className="absolute top-0 inset-x-0 h-px bg-white/10 z-10" />

      <div className="relative z-10 max-w-[1800px] mx-auto w-full flex flex-col h-full min-h-0">
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 pb-4 border-b border-white/10 will-change-transform flex-none"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.45em] text-white/50 font-mono mb-2">
              Silent Co-Driver
            </p>
            <h2 className="text-3xl font-black tracking-tight text-white/90">
              Live Dashboard
            </h2>
          </div>

          <div className="flex-1 flex justify-center mt-4 md:mt-0">
            <div className="flex flex-col items-center bg-white/5 border border-white/10 px-6 py-2 rounded-xl backdrop-blur-sm">
              <span className="text-[9px] uppercase tracking-[0.2em] text-white/50 font-mono mb-1.5">Driver Baseline Stress Calibrator</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/40 font-mono">Resting</span>
                <div className="w-32 h-1.5 bg-black/60 rounded-full overflow-hidden flex">
                  <div className={`h-full bg-green-500/80 w-1/4 transition-opacity duration-500 ${(analysisResult?.stress_score ?? 0) < 4 ? 'opacity-100' : 'opacity-20'}`} />
                  <div className={`h-full bg-yellow-500/80 w-1/4 transition-opacity duration-500 ${(analysisResult?.stress_score ?? 0) >= 4 && (analysisResult?.stress_score ?? 0) < 7 ? 'opacity-100' : 'opacity-20'}`} />
                  <div className={`h-full bg-red-500/80 w-1/2 transition-opacity duration-500 ${(analysisResult?.stress_score ?? 0) >= 7 ? 'opacity-100' : 'opacity-20'}`} />
                </div>
                <span className="text-[10px] text-white/40 font-mono">Aggressive</span>
              </div>
              <span className={`text-[9px] ${(analysisResult?.stress_score ?? 0) >= 7 ? 'text-red-400' : (analysisResult?.stress_score ?? 0) >= 4 ? 'text-yellow-400' : 'text-green-400'} mt-1 uppercase font-mono transition-colors duration-500`}>
                Current Profile: {(analysisResult?.stress_score ?? 0) >= 7 ? 'Aggressive' : (analysisResult?.stress_score ?? 0) >= 4 ? 'Stressed' : 'Calm'} (Base {((analysisResult?.stress_score || analysisResult?.stress_score === 0) ? analysisResult.stress_score : 2.5).toFixed(1)})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <button 
              onClick={exportReport}
              className="flex items-center gap-2 border border-white/10 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <Download className="w-4 h-4 text-white/80" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-mono">
                Export Log
              </span>
            </button>
            <div className="flex items-center gap-2 border border-white/10 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-white/80 font-mono">
                {isDemo ? 'Demo Mode' : 'Live Feed'}
              </span>
            </div>
          </div>
        </div>

        <div
          ref={cardsWrapRef}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0 will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* left column */}
          <div className="lg:col-span-1 flex flex-col gap-4 h-full min-h-0">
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

          {/* right column */}
          <div className="lg:col-span-2 flex flex-col gap-6 h-full min-h-0">
            <div className="flex-1 min-h-0">
              <TelemetryChart stressScore={analysisResult.stress_score} />
            </div>
            <div className="flex-none h-64 flex flex-col">
              <RadioIncidentLog logs={radioHistory} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveDashboard;
