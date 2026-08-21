import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, LayoutGrid, FileText, ChevronDown } from 'lucide-react';
import { auth } from '../lib/firebase';

interface UserProfileDropdownProps {
  onLogout: () => void;
  isDemo?: boolean;
  onNavigate?: (page: string) => void;
}

const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({ onLogout, isDemo, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const user = auth.currentUser;
  const userEmail = user?.email || (isDemo ? 'demo@ferrari.f1' : 'engineer@ferrari.f1');
  const userInitials = userEmail.substring(0, 2).toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 border border-white/10 hover:border-lime-400/30 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-300"
      >
        <div className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-mono text-[10px] font-bold border border-lime-400/30">
          {userInitials}
        </div>
        <span className="text-[10px] font-mono text-white/80 hidden md:block max-w-[100px] truncate">
          {userEmail}
        </span>
        <ChevronDown className={`w-3 h-3 text-white/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 glass-panel shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-2 border-b border-white/5 mb-1">
            <p className="text-[10px] text-white/50 font-mono uppercase tracking-widest">Signed in as</p>
            <p className="text-xs text-white font-mono truncate">{userEmail}</p>
          </div>
          
          <div className="flex flex-col">
            <button 
              onClick={() => { setIsOpen(false); onNavigate?.('user-profile'); }}
              className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 text-slate-300 hover:text-white text-xs font-mono transition-colors text-left"
            >
              <User className="w-3.5 h-3.5 text-lime-400/70" />
              User Profile
            </button>
            <button 
              onClick={() => { setIsOpen(false); onNavigate?.('features'); }}
              className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 text-slate-300 hover:text-white text-xs font-mono transition-colors text-left"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-lime-400/70" />
              Features
            </button>
            <button 
              onClick={() => { setIsOpen(false); onNavigate?.('your-plan'); }}
              className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 text-slate-300 hover:text-white text-xs font-mono transition-colors text-left"
            >
              <Settings className="w-3.5 h-3.5 text-lime-400/70" />
              Your Plan
            </button>
            <button 
              onClick={() => { setIsOpen(false); onNavigate?.('logs'); }}
              className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 text-slate-300 hover:text-white text-xs font-mono transition-colors text-left"
            >
              <FileText className="w-3.5 h-3.5 text-lime-400/70" />
              Logs
            </button>
          </div>

          <div className="mt-1 border-t border-white/5 pt-1">
            <button 
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-500/10 text-red-400/80 hover:text-red-400 text-xs font-mono transition-colors text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isDemo ? 'End Demo' : 'Log Out'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfileDropdown;
