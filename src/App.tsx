import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AuthScreen from './components/AuthScreen';
import LiveDashboard from './components/LiveDashboard';
import { ContactPage } from './components/SitePages';
import Navbar from './components/Navbar';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

function App() {
  const [view, setView] = useState<'auth' | 'dashboard' | 'demo' | 'contact'>('auth');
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && view === 'auth') {
        setView('dashboard');
      } else if (!user && view === 'dashboard') {
        setView('auth');
      }
    });
    return () => unsubscribe();
  }, [view]);

  const handleAnalysisResult = (result: any) => {
    // mock the lap number for extra visual flair if we don't have one
    const enrichedResult = { ...result, lap: Math.floor(Math.random() * 50) + 1 };
    
    setAnalysisResult(enrichedResult);
    setRadioHistory((prev) => [enrichedResult, ...prev].slice(0, 15)); // only keep the last 15
  };

  const isDashboard = view === 'dashboard' || view === 'demo';

  // Define transition variants
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 }
  };

  return (
    <div className="bg-black text-lime-400 font-sans overflow-x-hidden min-h-screen">
      {!isDashboard && (
        <Navbar 
          currentView={view} 
          onNavigate={(page) => setView(page as any)} 
          onDemo={() => setView('demo')} 
        />
      )}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={{ duration: 0.3 }}
          className="h-full w-full"
        >
          {view === 'auth' && (
            <AuthScreen 
              onLogin={() => setView('dashboard')} 
            />
          )}
          {view === 'contact' && <ContactPage onBack={() => setView('auth')} />}
          {isDashboard && (
            <LiveDashboard
              analysisResult={analysisResult}
              radioHistory={radioHistory}
              onAnalysisResult={handleAnalysisResult}
              isDemo={view === 'demo'}
              onExit={() => {
                setView('auth');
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
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
