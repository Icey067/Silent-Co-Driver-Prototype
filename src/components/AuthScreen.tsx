import React, { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import {
  Activity,
  Radio,
  Sparkles,
  ChevronDown,
  ArrowRight,
  Gauge,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-react';
import InteractiveCanvas from './InteractiveCanvas';

gsap.registerPlugin(ScrollTrigger);

interface AuthScreenProps {
  onLogin: () => void;
  onDemo?: () => void;
  onNavigate?: (page: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onDemo }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const authCardRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // GSAP Entrance & Scroll Animations
  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-badge', { opacity: 0, y: -20, duration: 0.8 })
        .from('.hero-title-1', { opacity: 0, y: 40, duration: 1.0 }, '-=0.5')
        .from('.hero-title-2', { opacity: 0, y: 40, duration: 1.0 }, '-=0.8')
        .from('.hero-sub', { opacity: 0, y: 30, duration: 0.8 }, '-=0.6')
        .from('.hero-cta', { opacity: 0, scale: 0.95, duration: 0.8 }, '-=0.5');

      // Scroll reveals for sections
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((section) => {
        gsap.from(section, {
          opacity: 0,
          y: 60,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        });
      });
    },
    { scope: containerRef }
  );

  const handleEmailAuth = async (e: React.FormEvent) => {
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
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password auth is not enabled. Please enable it in the Firebase Console (Authentication -> Sign-in method).');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onLogin();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={containerRef} className="relative w-full bg-black text-white selection:bg-lime-400 selection:text-black">
      {/* ── Fixed 3D F1 Canvas Staging ── */}
      <InteractiveCanvas modelPath="/f1car.glb" />

      {/* ── Rotating Telemetry Badge (Meadlight Spinner Style) ── */}
      <div className="fixed bottom-8 right-8 z-30 pointer-events-none hidden md:flex items-center justify-center">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
            <path
              id="textPath"
              d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
              fill="none"
            />
            <text className="text-[7.5px] font-mono tracking-[0.24em] fill-white/40 uppercase">
              <textPath href="#textPath">
                SILENT CO-DRIVER • AI PIT-WALL •
              </textPath>
            </text>
          </svg>
          <div className="absolute w-10 h-10 rounded-full bg-black/80 border border-lime-400/40 flex items-center justify-center shadow-lg shadow-lime-500/20 overflow-hidden">
            <Activity className="w-4 h-4 text-lime-400" />
          </div>
        </div>
      </div>

      {/* ── Main Scroll Content Root ── */}
      <div className="scroll-content-root relative z-20 w-full">
        
        {/* ══════════════════════════════════════════════════════════
            STAGE 1: HERO VIEWPORT (Meadlight Style)
        ══════════════════════════════════════════════════════════ */}
        <section
          ref={heroRef}
          className="relative min-h-screen w-full flex flex-col items-center justify-between px-6 py-24 text-center select-none"
        >
          {/* Top Pill */}
          <div className="hero-badge mt-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-badge text-xs font-mono text-lime-400 tracking-wider">
            <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
            LIVE TELEMETRY & ACOUSTIC COGNITION
          </div>

          {/* Huge Main Headline */}
          <div className="my-auto max-w-6xl">
            <h1 className="font-display text-[12vw] md:text-[8vw] lg:text-[7vw] font-bold tracking-tighter leading-none uppercase">
              <span className="hero-title-1 block text-chrome">
                SILENT
              </span>
              <span className="hero-title-2 block text-lime-glow mt-[-0.08em]">
                CO-DRIVER
              </span>
            </h1>

            <p className="hero-sub mt-6 max-w-xl mx-auto text-sm md:text-lg text-slate-400 font-normal leading-relaxed">
              Real-time driver stress classification, speech emotion decoding, and tactical pit-wall directive generation in under 100ms.
            </p>

            {/* Quick Actions */}
            <div className="hero-cta mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={onDemo}
                className="px-8 py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-mono font-bold text-sm tracking-wider uppercase transition-all duration-300 transform hover:scale-105 shadow-xl shadow-lime-500/20 flex items-center gap-2.5"
              >
                <Sparkles className="w-4 h-4" />
                Launch Live Demo Terminal
              </button>

              <button
                onClick={() => scrollToSection('auth-terminal')}
                className="px-8 py-4 rounded-xl glass-badge hover:border-white/30 text-white font-mono text-sm tracking-wider uppercase transition-all duration-300 flex items-center gap-2"
              >
                Team Clearance Login
                <ArrowRight className="w-4 h-4 text-lime-400" />
              </button>
            </div>
          </div>

          {/* Scroll Cue */}
          <div
            onClick={() => scrollToSection('acoustic-pipeline')}
            className="cursor-pointer flex flex-col items-center gap-2 text-slate-500 hover:text-lime-400 transition-colors"
          >
            <span className="text-[10px] font-mono tracking-[0.3em] uppercase">
              Scroll to Discover
            </span>
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
            STAGE 2: ACOUSTIC DSP & BIOMARKER ISOLATION
        ══════════════════════════════════════════════════════════ */}
        <section
          id="acoustic-pipeline"
          className="reveal-section min-h-screen w-full flex items-center justify-start px-8 lg:px-24 py-24"
        >
          <div className="w-full max-w-xl glass-panel-glow p-8 md:p-12 rounded-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-400/10 border border-lime-400/30 text-lime-300 text-xs font-mono uppercase">
              <Activity className="w-3.5 h-3.5" /> Stage 01 // DSP Pipeline
            </div>

            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white uppercase">
              Acoustic Extraction Under 140dB Cockpit Noise
            </h2>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed font-mono">
              Formula 1 V6 Turbo-Hybrid engine noise peaks above 130dB. Our DSP Python bridge analyzes pitch variance, mean energy spectral flux, and formant stability to isolate the driver's physiological state without loss of message context.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="bg-black/50 p-4 rounded-xl border border-white/10">
                <p className="text-2xl font-bold text-lime-400 font-mono">48 kHz</p>
                <p className="text-xs text-slate-400 font-mono uppercase mt-1">
                  Sampling Frequency
                </p>
              </div>
              <div className="bg-black/50 p-4 rounded-xl border border-white/10">
                <p className="text-2xl font-bold text-cyan-400 font-mono">0.02s</p>
                <p className="text-xs text-slate-400 font-mono uppercase mt-1">
                  Spectral Window
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
            STAGE 3: PIT-WALL INTELLIGENCE & TELEMETRY
        ══════════════════════════════════════════════════════════ */}
        <section
          id="intelligence-stage"
          className="reveal-section min-h-screen w-full flex items-center justify-end px-8 lg:px-24 py-24"
        >
          <div className="w-full max-w-xl glass-panel p-8 md:p-12 rounded-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase">
              <Gauge className="w-3.5 h-3.5" /> Stage 02 // Pit-Wall AI
            </div>

            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white uppercase">
              Tactical Directives When Every Millisecond Counts
            </h2>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed font-mono">
              Driver stress impacts braking points and lap delta by up to +0.8s. The AI engine synthesizes radio audio with live lap times to recommend optimal radio responses, calm down agitated drivers, and flag mechanical risks immediately.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 text-xs font-mono">
                <span className="text-slate-400">Stress Index Delta:</span>
                <span className="text-lime-400 font-bold">0 to 10 Scale</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 text-xs font-mono">
                <span className="text-slate-400">Tactical Intent:</span>
                <span className="text-cyan-400 font-bold">Undercut / Tyre Save</span>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
            STAGE 4: TRUSTED BY TEAMS
        ══════════════════════════════════════════════════════════ */}
        <section
          id="trusted-teams"
          className="reveal-section min-h-screen w-full flex flex-col items-center justify-center px-6 lg:px-12 py-24"
        >
          <div className="w-full max-w-5xl mx-auto flex flex-col gap-10">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white border-b border-white/10 pb-6 w-fit">
              Trusted By Teams
            </h2>

            <div className="bg-black/50 border border-white/10 backdrop-blur-xl p-8 rounded-2xl max-w-3xl shadow-xl">
              <p className="text-sm md:text-base leading-relaxed text-white/80 font-mono">
                Trusted by elite motorsport teams across the globe to maintain the critical communication link between driver and pit wall.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-4xl mx-auto w-full">
              {[
                {
                  name: 'Red Bull Racing',
                  hoverColor: 'group-hover:text-blue-500',
                  borderColor: 'hover:border-blue-500/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )
                },
                {
                  name: 'Mercedes-AMG',
                  hoverColor: 'group-hover:text-teal-400',
                  borderColor: 'hover:border-teal-400/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-10 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 2 L12 12 L3.5 17 M12 12 L20.5 17" />
                    </svg>
                  )
                },
                {
                  name: 'Scuderia Ferrari',
                  hoverColor: 'group-hover:text-red-500',
                  borderColor: 'hover:border-red-500/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-10 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <path d="M5 2h14v10c0 5-7 10-7 10S5 17 5 12V2z" />
                      <path d="M12 6c-2 0-3 2-3 4s1 2 2 4c-1 0-2 1-2 2h6c0-1-1-2-2-2 1-2 2-2 2-4s-1-4-3-4z" />
                    </svg>
                  )
                },
                {
                  name: 'Alpine',
                  hoverColor: 'group-hover:text-blue-400',
                  borderColor: 'hover:border-blue-400/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <path d="M12 3L2 21h6l4-7 4 7h6L12 3z" />
                    </svg>
                  )
                },
                {
                  name: 'Williams',
                  hoverColor: 'group-hover:text-sky-300',
                  borderColor: 'hover:border-sky-300/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <path d="M2 4l3 16h4l3-10 3 10h4L22 4h-4l-2 10-3-10h-2l-3 10-2-10H2z" />
                    </svg>
                  )
                },
                {
                  name: 'Audi',
                  hoverColor: 'group-hover:text-gray-200',
                  borderColor: 'hover:border-gray-200/50',
                  logo: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-14 h-10 mb-3 opacity-30 group-hover:opacity-100 transition-opacity duration-500">
                      <circle cx="5" cy="12" r="3.5" />
                      <circle cx="9.6" cy="12" r="3.5" />
                      <circle cx="14.2" cy="12" r="3.5" />
                      <circle cx="18.8" cy="12" r="3.5" />
                    </svg>
                  )
                }
              ].map((team) => (
                <div
                  key={team.name}
                  className={`group h-32 border border-white/10 bg-black/40 backdrop-blur-xl rounded-2xl flex flex-col items-center justify-center hover:bg-white/5 transition-all duration-500 shadow-lg cursor-default ${team.borderColor}`}
                >
                  {team.logo}
                  <span className={`text-white/30 font-mono font-bold uppercase tracking-widest text-xs transition-colors duration-500 ${team.hoverColor}`}>
                    {team.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
            STAGE 5: TEAM CLEARANCE & AUTH TERMINAL
        ══════════════════════════════════════════════════════════ */}
        <section
          id="auth-terminal"
          className="reveal-section min-h-screen w-full flex items-center justify-center px-6 py-24"
        >
          <div
            ref={authCardRef}
            className="w-full max-w-md glass-panel-glow p-8 md:p-10 rounded-3xl space-y-6 shadow-2xl relative"
          >
            {/* Ambient Corner Glow */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-lime-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-lime-400/10 border border-lime-400/30 flex items-center justify-center text-lime-400 mb-4 shadow-lg shadow-lime-500/20">
                <Radio className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                Pit-Wall Clearance
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {isLogin ? 'Enter team credentials to access telemetry feed' : 'Register new pit-wall engineer terminal'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-4 pt-2">
              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Engineer Work Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@ferrari.f1"
                    className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-lime-400 transition-colors font-mono placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                  Access Key (Password)
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-11 py-3 text-white text-sm focus:outline-none focus:border-lime-400 transition-colors font-mono placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-lime-400 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-black font-mono font-bold text-sm uppercase tracking-wider transition-all duration-300 shadow-lg shadow-lime-500/20 mt-2 flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'Authenticating…' : isLogin ? 'Establish Secure Link' : 'Initialize Profile'}
              </button>
            </form>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-xs font-mono text-slate-500 uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-black font-mono font-bold text-sm uppercase tracking-wider transition-all duration-300 shadow-lg shadow-lime-500/20 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}{' '}
                {loading ? 'Authenticating…' : 'Sign in with Google'}
              </button>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col gap-3 text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-xs font-mono text-slate-400 hover:text-lime-400 transition-colors"
              >
                {isLogin ? "Need pit clearance? Request Profile" : "Already cleared? Login"}
              </button>

              <button
                type="button"
                onClick={onDemo}
                className="w-full py-2.5 rounded-xl glass-badge hover:border-lime-400/50 text-lime-400 font-mono text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Bypass & Launch Demo Dashboard
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default AuthScreen;
