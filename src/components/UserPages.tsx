import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  User,
  LayoutGrid,
  Settings,
  FileText,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Car,
  Users,
  Radio,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { subscribeToAudioLogs, AudioLogEntry } from '../lib/db';

interface UserPageProps {
  view: 'user-profile' | 'features' | 'your-plan' | 'logs';
  onBack: () => void;
  isDemo?: boolean;
}

const timeAgo = (millis?: number) => {
  if (!millis) return 'Just now';
  const diff = Date.now() - millis;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const DEMO_LOGS: AudioLogEntry[] = [
  {
    id: 'mock1',
    lap: 42,
    createdAt: { toMillis: () => Date.now() - 1000 * 60 * 5 },
    driver_feedback_category: 'Tire Degradation',
    transcript: 'The rears are gone, I have no grip out of turn 3.',
    tactical_intent: 'Requesting pit stop',
    stress_score: 8.2,
    status: 'STRESSED',
  },
  {
    id: 'mock2',
    lap: 14,
    createdAt: { toMillis: () => Date.now() - 1000 * 60 * 45 },
    driver_feedback_category: 'Aerodynamics',
    transcript: 'I think we have some front wing damage, understeering massively.',
    tactical_intent: 'Check aero balance',
    stress_score: 5.6,
    status: 'STRESSED',
  },
];

export const UserPages: React.FC<UserPageProps> = ({ view, onBack, isDemo }) => {
  const user = auth.currentUser;
  const userEmail = user?.email || (isDemo ? 'demo@ferrari.f1' : 'engineer@ferrari.f1');

  const [audioLogs, setAudioLogs] = useState<AudioLogEntry[]>([]);

  useEffect(() => {
    if (view !== 'logs') return;

    if (isDemo) {
      setAudioLogs(DEMO_LOGS);
      return;
    }

    if (user) {
      const unsubscribe = subscribeToAudioLogs(user.uid, (logs) => setAudioLogs(logs));
      return () => unsubscribe();
    }
  }, [view, user, isDemo]);

  const renderContent = () => {
    switch (view) {
      case 'user-profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6">
              <div className="w-16 h-16 rounded-2xl bg-lime-400/15 text-lime-400 flex items-center justify-center font-mono text-xl font-bold border border-lime-400/30 shadow-glow-sm">
                {userEmail.substring(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl text-white font-bold font-display truncate">{userEmail}</h2>
                <p className="text-xs text-lime-400 font-mono mt-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Race Engineer · Level 4 Clearance
                </p>
                {isDemo && (
                  <span className="inline-block mt-2 text-[9px] font-mono uppercase tracking-widest text-yellow-400 border border-yellow-400/30 bg-yellow-400/10 rounded-full px-2 py-0.5">
                    Demo Session
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label-kicker">Team Association</label>
                <div className="mt-1.5 p-3 bg-white/[0.04] border border-white/10 rounded-xl text-white font-mono text-sm flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-lime-400/70" /> Scuderia Ferrari HP
                </div>
              </div>
              <div>
                <label className="label-kicker">Assigned Driver</label>
                <div className="mt-1.5 p-3 bg-white/[0.04] border border-white/10 rounded-xl text-white font-mono text-sm flex items-center gap-2.5">
                  <Car className="w-4 h-4 text-red-400/80" /> Charles Leclerc (Car 16)
                </div>
              </div>
              <div>
                <label className="label-kicker">Contact</label>
                <div className="mt-1.5 p-3 bg-white/[0.04] border border-white/10 rounded-xl text-white font-mono text-sm flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sky-400/70" />
                  <span className="truncate">{userEmail}</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'features':
        return (
          <div className="space-y-5">
            <h2 className="font-display text-lg text-white font-bold">Active Telemetry Features</h2>
            <div className="grid gap-3">
              {[
                { name: 'Live Tire Degradation Modeling', active: true },
                { name: 'Predictive Competitor Pace', active: true },
                { name: 'AI Voice Sentiment Analysis', active: true },
                { name: 'Automated Pit Strategy Engine', active: true },
                { name: 'Aerodynamic Load Mapping', active: false },
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 bg-white/[0.03] border border-white/10 rounded-xl hover:border-white/20 transition-colors"
                >
                  <span className="text-white font-mono text-xs">{feature.name}</span>
                  {feature.active ? (
                    <span className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono uppercase tracking-wider whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-white/30 text-[10px] font-mono uppercase tracking-wider whitespace-nowrap">
                      <Lock className="w-3 h-3" /> Upgrade
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'your-plan':
        return (
          <div className="space-y-6 text-center py-2">
            <div className="inline-flex p-4 rounded-2xl bg-lime-400/10 border border-lime-400/25 mb-2 shadow-glow-sm">
              <Settings className="w-8 h-8 text-lime-400" />
            </div>
            <h2 className="font-display text-2xl text-white font-bold">
              {isDemo ? 'Demo Mode' : 'Enterprise Access'}
            </h2>
            <p className="text-white/65 font-mono text-xs leading-relaxed max-w-md mx-auto">
              {isDemo
                ? 'You are currently experiencing a restricted preview of the Silent Co-Driver platform. Some backend telemetry features and permanent storage are disabled.'
                : 'Your account is provisioned under the Scuderia Ferrari Enterprise SLA. You have unlimited access to live track data, AI inferences, and predictive modeling during race weekends.'}
            </p>
            <div className="mt-6 p-6 bg-gradient-to-br from-lime-400/15 via-transparent to-transparent border border-lime-400/25 rounded-2xl">
              <div className="font-display text-3xl text-lime-400 font-bold mb-1 tracking-tight">
                {isDemo ? 'TRIAL' : 'PRO'}
              </div>
              <div className="text-[10px] text-lime-400/70 font-mono uppercase tracking-[0.3em]">
                {isDemo ? 'Preview Access' : 'Active License'}
              </div>
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="space-y-5">
            <h2 className="font-display text-lg text-white font-bold flex items-center gap-2">
              Radio Analysis History
              {audioLogs.length > 0 && (
                <span className="text-[9px] font-mono text-lime-400/80 border border-lime-400/25 bg-lime-400/10 rounded-full px-2 py-0.5 tabular-nums">
                  {audioLogs.length}
                </span>
              )}
            </h2>
            {audioLogs.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 border border-dashed border-white/10 rounded-xl text-center">
                <Radio className="w-5 h-5 text-white/20" />
                <p className="text-white/40 font-mono text-xs">
                  No audio logs found. Upload audio in the dashboard to generate logs.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1 custom-scrollbar">
                {audioLogs.map((log, i) => (
                  <div
                    key={log.id || i}
                    className="flex flex-col gap-2 p-4 bg-white/[0.03] border border-white/10 hover:border-lime-400/30 transition-colors rounded-xl"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="text-[10px] text-lime-400/90 font-mono tracking-widest uppercase flex items-center gap-2 flex-wrap">
                        <span>LAP {log.lap ?? '--'}</span>
                        <span className="w-1 h-1 rounded-full bg-white/25" />
                        <span className="text-white/40">{timeAgo(log.createdAt?.toMillis())}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider border border-white/15 bg-white/5 text-white/70 whitespace-nowrap">
                        {log.driver_feedback_category || 'General'}
                      </span>
                    </div>
                    <p className="text-sm text-white/90 font-medium italic leading-relaxed">
                      “{log.transcript}”
                    </p>
                    <p className="text-[11px] text-cyan-300/80 font-mono">
                      INTENT: {log.tactical_intent || 'Acknowledged'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (view) {
      case 'user-profile':
        return 'User Profile';
      case 'features':
        return 'Available Features';
      case 'your-plan':
        return 'License & Plan';
      case 'logs':
        return 'System Logs';
      default:
        return '';
    }
  };

  const getIcon = () => {
    switch (view) {
      case 'user-profile':
        return <User className="w-5 h-5 text-lime-400" />;
      case 'features':
        return <LayoutGrid className="w-5 h-5 text-lime-400" />;
      case 'your-plan':
        return <Settings className="w-5 h-5 text-lime-400" />;
      case 'logs':
        return <FileText className="w-5 h-5 text-lime-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-carbon-950 pt-24 pb-12 px-4 md:px-8 flex flex-col items-center">
      {/* ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[380px] rounded-full blur-[130px] bg-lime-500 opacity-[0.07]" />
      </div>

      <div className="relative w-full max-w-2xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-lime-400 transition-colors font-mono text-xs uppercase tracking-widest mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Dashboard
        </button>

        <div className="glass-panel rounded-2xl p-6 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">{getIcon()}</div>

          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-lime-400/10 border border-lime-400/25 rounded-xl shadow-glow-sm">{getIcon()}</div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">{getTitle()}</h1>
          </div>

          {renderContent()}
        </div>
      </div>
    </div>
  );
};
