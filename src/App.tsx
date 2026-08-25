import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AuthScreen from './components/AuthScreen';
import LiveDashboard from './components/LiveDashboard';
import { ContactPage } from './components/SitePages';
import Navbar from './components/Navbar';
import { UserPages } from './components/UserPages';
import { auth } from './lib/firebase';
import { saveAudioLog } from './lib/db';
import { onAuthStateChanged } from 'firebase/auth';

type ViewState = 'auth' | 'dashboard' | 'demo' | 'contact' | 'user-profile' | 'features' | 'your-plan' | 'logs';

function App() {
  const [view, setView] = useState<ViewState>('auth');
  const [analysisResult, setAnalysisResult] = useState<any>({
    transcript: '',
    mood: 'Standby',
    stress_score: 0,
    confidence: 0,
    driver_feedback_category: '',
    actionable_insight: '',
    tactical_intent: ''
  });
  
  const [radioHistory, setRadioHistory] = useState<any[]>([]);

  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && view === 'auth') {
        setView('dashboard');
        setIsDemoMode(false);
      } else if (!user && view === 'dashboard' && !isDemoMode) {
        setView('auth');
      }
    });
    return () => unsubscribe();
  }, [view, isDemoMode]);

  const handleAnalysisResult = async (result: any) => {
    // mock the lap number for extra visual flair if we don't have one
    const enrichedResult = { ...result, lap: Math.floor(Math.random() * 50) + 1 };
    
    setAnalysisResult(enrichedResult);
    setRadioHistory((prev) => [enrichedResult, ...prev].slice(0, 15)); // only keep the last 15
    
    if (auth.currentUser) {
      try {
        await saveAudioLog(auth.currentUser.uid, {
          transcript: enrichedResult.transcript || '',
          driver_feedback_category: enrichedResult.driver_feedback_category || '',
          tactical_intent: enrichedResult.tactical_intent || '',
          stress_score: Number(enrichedResult.stress_score) || 0,
          status: enrichedResult.status || '',
          lap: enrichedResult.lap || 1
        });
      } catch (err) {
        console.error("Failed to save audio log to Firestore", err);
      }
    }
  };

  const isDashboardLayout = ['dashboard', 'demo', 'user-profile', 'features', 'your-plan', 'logs'].includes(view);
  const isUserPage = ['user-profile', 'features', 'your-plan', 'logs'].includes(view);

  // Define transition variants
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 }
  };

  return (
    <div className="bg-carbon-950 text-lime-400 font-sans min-h-screen">
      {!isDashboardLayout && (
        <Navbar 
          currentView={view} 
          onNavigate={(page) => { setView(page as any); setIsDemoMode(false); }} 
          onDemo={() => { setView('demo'); setIsDemoMode(true); }} 
        />
      )}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={isDashboardLayout ? 'dashboard-layout' : view}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={{ duration: 0.3 }}
          className="w-full relative h-full flex flex-col"
        >
          {view === 'auth' && (
            <AuthScreen 
              onLogin={() => { setView('dashboard'); setIsDemoMode(false); }} 
              onDemo={() => { setView('demo'); setIsDemoMode(true); }}
            />
          )}
          {view === 'contact' && <ContactPage onBack={() => setView('auth')} />}
          
          {isDashboardLayout && (
            <div className="relative w-full min-h-screen flex flex-col overflow-hidden">
              <div className="absolute inset-0 z-0">
                <LiveDashboard
                  analysisResult={analysisResult}
                  radioHistory={radioHistory}
                  onAnalysisResult={handleAnalysisResult}
                  isDemo={isDemoMode}
                  onNavigate={(page) => setView(page as any)}
                  onExit={() => {
                    setView('auth');
                    setIsDemoMode(false);
                    // optionally reset state when exiting demo
                    setAnalysisResult({
                      transcript: '',
                      mood: 'Standby',
                      stress_score: 0,
                      confidence: 0,
                      driver_feedback_category: '',
                      actionable_insight: '',
                      tactical_intent: ''
                    });
                    setRadioHistory([]);
                  }}
                />
              </div>

              <AnimatePresence mode="wait">
                {isUserPage && (
                  <motion.div
                    key={view}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 z-10 bg-black overflow-y-auto"
                  >
                    <UserPages 
                      view={view as any} 
                      onBack={() => setView(isDemoMode ? 'demo' : 'dashboard')}
                      isDemo={isDemoMode}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
