import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogOut, Settings, LayoutGrid, FileText, ChevronDown } from 'lucide-react';
import { auth } from '../lib/firebase';

interface UserProfileDropdownProps {
  onLogout: () => void;
  isDemo?: boolean;
  onNavigate?: (page: string) => void;
}

const MENU_ITEMS = [
  { key: 'user-profile', label: 'User Profile', icon: User },
  { key: 'features', label: 'Features', icon: LayoutGrid },
  { key: 'your-plan', label: 'Your Plan', icon: Settings },
  { key: 'logs', label: 'Logs', icon: FileText },
] as const;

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
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={`flex items-center gap-2 border px-3 py-1.5 rounded-xl transition-all duration-300 ${
          isOpen
            ? 'border-lime-400/40 bg-white/10'
            : 'border-white/10 hover:border-lime-400/30 bg-white/5 hover:bg-white/10'
        }`}
      >
        <div className="w-6 h-6 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-mono text-[10px] font-bold border border-lime-400/30">
          {userInitials}
        </div>
        <span className="text-[10px] font-mono text-white/80 hidden md:block max-w-[120px] truncate">
          {userEmail}
        </span>
        {isDemo && (
          <span className="hidden md:inline text-[8px] font-mono uppercase tracking-widest text-yellow-400 border border-yellow-400/30 bg-yellow-400/10 rounded-full px-1.5 py-px">
            Demo
          </span>
        )}
        <ChevronDown className={`w-3 h-3 text-white/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            role="menu"
            className="absolute right-0 mt-2 w-52 rounded-xl glass-panel shadow-panel py-2 z-50 origin-top-right"
          >
            <div className="px-4 py-2 border-b border-white/5 mb-1">
              <p className="text-[9px] text-white/40 font-mono uppercase tracking-[0.25em]">Signed in as</p>
              <p className="text-xs text-white font-mono truncate mt-0.5">{userEmail}</p>
            </div>

            <div className="flex flex-col">
              {MENU_ITEMS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  role="menuitem"
                  onClick={() => {
                    setIsOpen(false);
                    onNavigate?.(key);
                  }}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-white/5 text-slate-300 hover:text-white text-xs font-mono transition-colors text-left group"
                >
                  <span className="w-6 h-6 rounded-md bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-lime-400/30 group-hover:bg-lime-400/10 transition-colors">
                    <Icon className="w-3 h-3 text-lime-400/70" />
                  </span>
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-1 border-t border-white/5 pt-1">
              <button
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-500/10 text-red-400/70 hover:text-red-400 text-xs font-mono transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-red-500/5 border border-red-500/20 flex items-center justify-center">
                  <LogOut className="w-3 h-3" />
                </span>
                {isDemo ? 'End Demo' : 'Log Out'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfileDropdown;
