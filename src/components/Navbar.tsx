import React, { useState, useEffect } from 'react';
import { Activity, Sparkles } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (page: string) => void;
  onDemo: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onDemo }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    if (currentView !== 'auth') {
      onNavigate('auth');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 px-4 md:px-12 py-4 pointer-events-none transition-all duration-300">
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between p-3 pl-4 pr-3 rounded-2xl pointer-events-auto transition-all duration-500 ${
          isScrolled
            ? 'glass-panel shadow-panel border-white/15'
            : 'bg-black/20 backdrop-blur-sm border border-transparent'
        }`}
      >
        {/* Brand */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onNavigate('auth')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('auth')}
        >
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-lime-400/10 border border-lime-400/40 flex items-center justify-center group-hover:scale-105 group-hover:shadow-glow-sm transition-all">
              <Activity className="w-[18px] h-[18px] text-lime-400" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-lime-400 animate-ping" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold tracking-widest uppercase text-sm text-white flex items-center gap-1.5">
              SILENT CO-DRIVER
            </span>
            <span className="text-[9px] font-mono text-lime-400/80 tracking-[0.25em] uppercase mt-0.5">
              AI PIT-WALL OS
            </span>
          </div>
        </div>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest text-slate-300">
          <button
            onClick={() => scrollTo('acoustic-pipeline')}
            className="hover:text-lime-400 transition-colors uppercase"
          >
            DSP Pipeline
          </button>
          <button
            onClick={() => scrollTo('intelligence-stage')}
            className="hover:text-lime-400 transition-colors uppercase"
          >
            Tactical AI
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className={`transition-colors uppercase ${
              currentView === 'contact' ? 'text-lime-400 font-bold' : 'hover:text-lime-400'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Action Button */}
        <button
          onClick={onDemo}
          className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-mono font-bold text-xs uppercase tracking-wider transition-all duration-300 transform hover:scale-105 shadow-md shadow-lime-500/20 flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Launch Terminal</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
