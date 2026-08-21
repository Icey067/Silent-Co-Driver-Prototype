import React, { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Cpu, Shield, Zap } from 'lucide-react';

interface AuthScreenProps {
  onLogin: () => void;
  // These props are kept for compatibility with App.tsx but no longer used in the component body
  onDemo?: () => void;
  onNavigate?: (page: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    gsap.set(overlayRef.current, { opacity: 1 });
    gsap.set(textRef.current, { opacity: 0, x: -40 });
    gsap.set(formRef.current, { opacity: 0, x: 40 });

    tl.to(overlayRef.current, {
      opacity: 0,
      duration: 1.5,
      ease: 'power2.inOut',
    })
    .to(textRef.current, { opacity: 1, x: 0, duration: 1.2 }, '-=1.0')
    .to(formRef.current, { opacity: 1, x: 0, duration: 1.2 }, '-=1.0');
  }, { scope: containerRef });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 16;
      const y = (e.clientY / window.innerHeight - 0.5) * 16;
      gsap.to('.hero-video-layer', {
        x: x * -0.4,
        y: y * -0.4,
        duration: 2.0,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onLogin();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="scroll-container" className="w-full h-screen overflow-y-auto overflow-x-hidden snap-y snap-mandatory bg-black">
      {/* HERO SECTION */}
      <section
        ref={containerRef}
        className="relative w-full h-screen snap-start shrink-0 overflow-hidden bg-black flex items-center justify-center"
      >
        <div className="hero-video-layer absolute inset-0 scale-110">
          <img
            src="/f1bg.png"
            alt="F1 Car Background"
            className="w-full h-full object-cover opacity-30 select-none"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div
          ref={overlayRef}
          className="absolute inset-0 bg-black z-10 pointer-events-none"
        />

        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 100%)',
          }}
        />

        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 lg:px-12 h-full flex flex-col lg:flex-row items-center justify-center lg:justify-between pt-24 lg:pt-0">
          
          {/* Left Side: Text */}
          <div ref={textRef} className="lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left mb-12 lg:mb-0 select-none mt-12 lg:mt-0">
            <p className="text-[10px] lg:text-xs uppercase tracking-[0.5em] text-lime-400/70 font-semibold mb-6 lg:mb-8 font-mono">
              AI-Powered Motorsport Intelligence
            </p>

            <h1 className="text-[12vw] md:text-[8vw] lg:text-[6vw] font-black tracking-[-0.04em] leading-[0.9] mb-6 lg:mb-8">
              <span
                className="block text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(160deg, #ffffff 0%, #a0a0a0 100%)' }}
              >
                SILENT
              </span>
              <span
                className="block text-transparent bg-clip-text mt-[-0.02em]"
                style={{ backgroundImage: 'linear-gradient(160deg, #888888 0%, #ffffff 100%)' }}
              >
                CO-DRIVER
              </span>
            </h1>

            <p className="max-w-md text-slate-300/70 text-sm md:text-base leading-relaxed tracking-wide">
              Real-time stress analysis &amp; race radio intelligence —
              built for when every millisecond counts.
            </p>
          </div>

          {/* Right Side: Auth Box */}
          <div ref={formRef} className="lg:w-1/2 w-full max-w-xl flex justify-center lg:justify-end">
            <div className="w-full max-w-[480px] bg-white/5 backdrop-blur-xl border border-white/10 p-10 lg:p-12 rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-lime-500/20 via-lime-400 to-lime-500/20" />
              
              <h2 className="text-2xl font-semibold text-white mb-2">
                {isLogin ? 'Access Terminal' : 'Request Access'}
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                {isLogin ? 'Enter your credentials to connect to live telemetry.' : 'Create a secure profile for trackside analysis.'}
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <label className="text-xs uppercase tracking-wider text-slate-500 font-mono">Team Email</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-lg px-5 py-4 text-white text-base focus:outline-none focus:border-lime-500/50 focus:ring-1 focus:ring-lime-500/50 transition-colors"
                    placeholder="engineer@team.com"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs uppercase tracking-wider text-slate-500 font-mono">Clearance Code (Password)</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-lg px-5 py-4 text-white text-base focus:outline-none focus:border-lime-500/50 focus:ring-1 focus:ring-lime-500/50 transition-colors"
                    placeholder="••••••••"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="mt-6 w-full bg-lime-500 hover:bg-lime-400 disabled:opacity-50 disabled:hover:bg-lime-500 text-black font-semibold py-3 text-base rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? 'Processing...' : (isLogin ? 'Establish Connection' : 'Initialize Profile')}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button 
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  disabled={loading}
                  className="text-xs text-slate-500 hover:text-lime-400 disabled:opacity-50 transition-colors"
                >
                  {isLogin ? "Don't have clearance? Request Access" : "Already have clearance? Access Terminal"}
                </button>
              </div>
            </div>
          </div>

        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce hidden lg:block opacity-50 z-20">
          <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-lime-400 to-transparent" />
        </div>
      </section>

      {/* Features */}
      <section className="relative w-full h-screen snap-start shrink-0 flex items-center justify-center px-6 lg:px-12 bg-black text-white">
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-12 pt-20 lg:pt-0">
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white border-b border-white/10 pb-6 w-fit">
            Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-white/10 bg-black/40 backdrop-blur-md p-8 rounded-xl hover:border-lime-500/50 transition-colors">
              <Zap className="w-8 h-8 text-lime-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide">Real-time Telemetry</h3>
              <p className="text-sm leading-relaxed text-white/60 font-mono">Instantaneous ingestion and analysis of driver radio communications with zero perceived latency.</p>
            </div>
            <div className="border border-white/10 bg-black/40 backdrop-blur-md p-8 rounded-xl hover:border-lime-500/50 transition-colors">
              <Cpu className="w-8 h-8 text-lime-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide">AI-Powered Sentiment</h3>
              <p className="text-sm leading-relaxed text-white/60 font-mono">Deep learning models interpret driver tone, cadence, and vocabulary to accurately assess stress levels.</p>
            </div>
            <div className="border border-white/10 bg-black/40 backdrop-blur-md p-8 rounded-xl hover:border-lime-500/50 transition-colors">
              <Shield className="w-8 h-8 text-lime-400 mb-6" />
              <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide">Secure Enclave</h3>
              <p className="text-sm leading-relaxed text-white/60 font-mono">All pit-wall communications are encrypted end-to-end, ensuring complete competitor isolation and privacy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="relative w-full h-screen snap-start shrink-0 flex items-center justify-center px-6 lg:px-12 bg-[#050505] text-white">
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-12 pt-20 lg:pt-0">
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white border-b border-white/10 pb-6 w-fit">
            Technology
          </h2>
          <div className="space-y-8 bg-black/40 backdrop-blur-md border border-white/10 p-10 rounded-xl max-w-3xl">
            <p className="text-base leading-relaxed text-white/80 font-mono">
              Silent Co-Driver leverages state-of-the-art audio processing and large language models (LLMs) tuned specifically for high-noise, high-stress motorsport environments.
            </p>
            <div className="border-l-2 border-lime-400 pl-8 space-y-8 mt-8">
              <div>
                <h4 className="text-lime-400 font-bold uppercase tracking-wider mb-3 text-base">Audio Processing Pipeline</h4>
                <p className="text-sm text-white/60 font-mono leading-relaxed">Active noise cancellation models trained on F1 engine frequencies isolate human speech from track background noise before parsing.</p>
              </div>
              <div>
                <h4 className="text-lime-400 font-bold uppercase tracking-wider mb-3 text-base">Inference Engine</h4>
                <p className="text-sm text-white/60 font-mono leading-relaxed">Sub-100ms inference times achieved via edge-deployed ML models, providing tactical suggestions to race engineers instantly without cloud roundtrips.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Teams */}
      <section className="relative w-full h-screen snap-start shrink-0 flex items-center justify-center px-6 lg:px-12 bg-black text-white">
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-12 pt-20 lg:pt-0">
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white border-b border-white/10 pb-6 w-fit">
            Trusted By Teams
          </h2>
          <p className="text-base leading-relaxed text-white/80 mb-4 bg-black/40 backdrop-blur-md border border-white/10 p-8 rounded-xl max-w-3xl font-mono">
            Trusted by elite motorsport teams across the globe to maintain the critical communication link between driver and pit wall.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-3xl">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-28 border border-white/10 bg-black/40 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors">
                <span className="text-white/30 font-bold uppercase tracking-widest text-sm">Team {i}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AuthScreen;
