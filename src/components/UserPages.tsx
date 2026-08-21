import React, { useEffect, useState } from 'react';
import { ArrowLeft, User, LayoutGrid, Settings, FileText, CheckCircle2 } from 'lucide-react';
import { auth } from '../lib/firebase';
import { subscribeToAudioLogs } from '../lib/db';

interface UserPageProps {
  view: 'user-profile' | 'features' | 'your-plan' | 'logs';
  onBack: () => void;
  isDemo?: boolean;
}

export const UserPages: React.FC<UserPageProps> = ({ view, onBack, isDemo }) => {
  const user = auth.currentUser;
  const userEmail = user?.email || (isDemo ? 'demo@ferrari.f1' : 'engineer@ferrari.f1');
  
  const [audioLogs, setAudioLogs] = useState<any[]>([]);

  useEffect(() => {
    if (view === 'logs') {
      if (isDemo) {
        // Set mock data for demo mode
        setAudioLogs([
          {
            id: 'mock1',
            lap: 42,
            createdAt: { toMillis: () => Date.now() - 1000 * 60 * 5 },
            driver_feedback_category: 'Tire Degradation',
            transcript: 'The rears are gone, I have no grip out of turn 3.',
            tactical_intent: 'Requesting pit stop'
          },
          {
            id: 'mock2',
            lap: 14,
            createdAt: { toMillis: () => Date.now() - 1000 * 60 * 45 },
            driver_feedback_category: 'Aerodynamics',
            transcript: 'I think we have some front wing damage, understeering massively.',
            tactical_intent: 'Check aero balance'
          }
        ]);
      } else if (user) {
        const unsubscribe = subscribeToAudioLogs(user.uid, (logs) => {
          setAudioLogs(logs);
        });
        return () => unsubscribe();
      }
    }
  }, [view, user, isDemo]);

  const renderContent = () => {
    switch (view) {
      case 'user-profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6">
              <div className="w-16 h-16 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-mono text-xl font-bold border border-lime-400/30">
                {userEmail.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl text-white font-bold">{userEmail}</h2>
                <p className="text-sm text-lime-400 font-mono mt-1">Race Engineer (Level 4 Clearance)</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-white/50 uppercase tracking-widest font-mono">Team Association</label>
                <div className="mt-1 p-3 bg-white/5 border border-white/10 rounded-lg text-white font-mono text-sm">
                  Scuderia Ferrari HP
                </div>
              </div>
              <div>
                <label className="text-[10px] text-white/50 uppercase tracking-widest font-mono">Assigned Driver</label>
                <div className="mt-1 p-3 bg-white/5 border border-white/10 rounded-lg text-white font-mono text-sm">
                  Charles Leclerc (Car 16)
                </div>
              </div>
            </div>
          </div>
        );

      case 'features':
        return (
          <div className="space-y-6">
            <h2 className="text-xl text-white font-bold mb-6">Active Telemetry Features</h2>
            <div className="grid gap-4">
              {[
                { name: 'Live Tire Degradation Modeling', active: true },
                { name: 'Predictive Competitor Pace', active: true },
                { name: 'AI Voice Sentiment Analysis', active: true },
                { name: 'Automated Pit Strategy Engine', active: true },
                { name: 'Aerodynamic Load Mapping', active: false },
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl">
                  <span className="text-white font-mono text-sm">{feature.name}</span>
                  {feature.active ? (
                    <span className="flex items-center gap-1.5 text-lime-400 text-[10px] font-mono uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" /> Enabled
                    </span>
                  ) : (
                    <span className="text-white/30 text-[10px] font-mono uppercase tracking-wider">
                      Requires Upgrade
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'your-plan':
        return (
          <div className="space-y-6 text-center py-4">
            <div className="inline-block p-4 rounded-full bg-lime-400/10 mb-4">
              <Settings className="w-10 h-10 text-lime-400" />
            </div>
            <h2 className="text-2xl text-white font-bold">{isDemo ? 'Demo Mode' : 'Enterprise Access'}</h2>
            <p className="text-white/70 font-mono text-sm max-w-md mx-auto">
              {isDemo 
                ? 'You are currently experiencing a restricted preview of the Silent Co-Driver platform. Some backend telemetry features and permanent storage are disabled.'
                : 'Your account is provisioned under the Scuderia Ferrari Enterprise SLA. You have unlimited access to live track data, AI inferences, and predictive modeling during race weekends.'}
            </p>
            <div className="mt-8 p-6 bg-gradient-to-br from-lime-400/10 to-transparent border border-lime-400/20 rounded-2xl">
              <div className="text-3xl text-lime-400 font-bold mb-1">{isDemo ? 'TRIAL' : 'PRO'}</div>
              <div className="text-[10px] text-lime-400/70 font-mono uppercase tracking-widest">{isDemo ? 'Preview Access' : 'Active License'}</div>
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="space-y-6">
            <h2 className="text-xl text-white font-bold mb-4">Radio Audio Analysis History</h2>
            {audioLogs.length === 0 ? (
              <div className="p-4 border border-white/5 rounded-lg text-white/50 text-center font-mono text-xs">
                No audio logs found. Upload audio in the dashboard to generate logs.
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {audioLogs.map((log, i) => (
                  <div key={log.id || i} className="flex flex-col gap-2 p-4 bg-white/5 border border-white/10 hover:border-lime-400/30 transition-colors rounded-xl text-slate-300 relative group">
                    <div className="flex justify-between items-start mb-1">
                      <div className="text-[10px] text-lime-400 font-mono tracking-widest uppercase flex items-center gap-2">
                        <span>LAP {log.lap || '--'}</span>
                        <span className="w-1 h-1 rounded-full bg-white/30" />
                        <span>{log.createdAt ? new Date(log.createdAt.toMillis ? log.createdAt.toMillis() : Date.now()).toLocaleString() : 'Just now'}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono border border-white/20 text-white/70">
                        {log.driver_feedback_category || 'General'}
                      </span>
                    </div>
                    <p className="text-sm text-white/90 font-medium italic">"{log.transcript}"</p>
                    <p className="text-xs text-lime-400/80 font-mono mt-1">INTENT: {log.tactical_intent || 'Acknowledged'}</p>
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
      case 'user-profile': return 'User Profile';
      case 'features': return 'Available Features';
      case 'your-plan': return 'License & Plan';
      case 'logs': return 'System Logs';
      default: return '';
    }
  };

  const getIcon = () => {
    switch (view) {
      case 'user-profile': return <User className="w-5 h-5 text-lime-400" />;
      case 'features': return <LayoutGrid className="w-5 h-5 text-lime-400" />;
      case 'your-plan': return <Settings className="w-5 h-5 text-lime-400" />;
      case 'logs': return <FileText className="w-5 h-5 text-lime-400" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-12 px-6 md:px-12 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors font-mono text-xs uppercase tracking-widest mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="glass-panel border border-white/10 rounded-2xl p-6 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            {getIcon()}
          </div>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-lime-400/10 rounded-xl">
              {getIcon()}
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">{getTitle()}</h1>
          </div>

          {renderContent()}
        </div>
      </div>
    </div>
  );
};
