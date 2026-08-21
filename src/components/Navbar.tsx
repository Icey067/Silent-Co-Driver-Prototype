import React, { useState, useEffect } from 'react';
import f1Logo from '../../assets/f1 icon-1.jpg';

interface NavbarProps {
  currentView: string;
  onNavigate: (page: string) => void;
  onDemo: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onDemo }) => {
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    let lastScrollY = 0;
    
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement | Window;
      const currentScrollY = target === window ? window.scrollY : (target as HTMLElement).scrollTop;
      
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsHidden(true); // scrolling down
      } else {
        setIsHidden(false); // scrolling up or at top
      }
      
      lastScrollY = currentScrollY;
    };
    
    // We check the scroll-container from AuthScreen
    const container = document.getElementById('scroll-container');
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, [currentView]);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 px-6 lg:px-12 py-6 flex items-center justify-between pointer-events-auto transition-all duration-500 ease-in-out ${isHidden ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}>
      <div 
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => onNavigate('auth')}
      >
        <img 
          src={f1Logo} 
          alt="Silent Co-Driver Icon" 
          className="w-8 h-8 object-cover rounded group-hover:opacity-80 transition-opacity"
        />
        <span className="font-black tracking-tighter uppercase text-white">Silent Co-Driver</span>
      </div>
      
      <div className="hidden md:flex items-center gap-8 text-xs font-mono uppercase tracking-widest text-slate-400">
        <button 
          onClick={() => onNavigate('contact')} 
          className={`transition-colors uppercase tracking-widest ${
            currentView === 'contact' ? 'text-lime-400 font-bold' : 'hover:text-lime-400'
          }`}
        >
          Contact
        </button>
        <button 
          onClick={onDemo}
          className="border border-lime-500/50 text-lime-400 hover:bg-lime-500 hover:text-black transition-colors px-4 py-2 rounded-lg font-bold uppercase"
        >
          Try Demo
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
