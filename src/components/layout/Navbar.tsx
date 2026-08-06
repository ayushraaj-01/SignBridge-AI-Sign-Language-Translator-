import React from 'react';
import {
  Hand,
  Video,
  MessageCircle,
  BookOpen,
  Target,
  History,
  User,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { UserPreferences, UserProfile } from '../../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: UserProfile;
  onOpenAuth: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  user,
  onOpenAuth,
  preferences,
  onUpdatePreferences,
}) => {
  const navItems = [
    { label: 'Home', path: '/', icon: Hand },
    { label: 'Translate', path: '/translate', icon: Video, badge: 'Live AI' },
    { label: 'Conversation', path: '/conversation', icon: MessageCircle },
    { label: 'Learn', path: '/learn', icon: BookOpen },
    { label: 'Practice', path: '/practice', icon: Target },
    { label: 'History', path: '/history', icon: History },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-500 via-accent-500 to-cyan-400 p-0.5 shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-all">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Hand className="w-5 h-5 text-brand-400 group-hover:text-white transition-colors animate-float" />
            </div>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-black text-xl tracking-tight text-white flex items-center gap-1">
              SignBridge
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            </span>
            <span className="text-[10px] text-slate-400 font-medium -mt-1 tracking-wider uppercase">
              AI Sign Language Translator
            </span>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white bg-slate-900 border border-brand-500/40 shadow-inner'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : ''}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.2 rounded-full bg-accent-500/20 text-accent-300 border border-accent-500/30 text-[9px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={() =>
              onUpdatePreferences({
                theme: preferences.theme === 'dark' ? 'light' : 'dark',
              })
            }
            title="Toggle Light/Dark Theme"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            {preferences.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-brand-400" />
            )}
          </button>

          {/* User Profile Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/50 text-slate-200 text-xs font-medium transition-all"
          >
            <div className="w-6 h-6 rounded-full bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden sm:inline">{user.name}</span>
            {user.isGuest && (
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
                Guest
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
