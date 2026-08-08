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
    <header className="sticky top-0 z-50 w-full bg-[#030712]/85 backdrop-blur-2xl border-b border-indigo-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3.5 group focus:outline-none"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 via-cyan-400 to-sky-300 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-all">
            <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center">
              <Hand className="w-5.5 h-5.5 text-cyan-400 group-hover:text-white transition-colors" />
            </div>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5 font-heading">
              SignBridge
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </span>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase -mt-0.5">
              AI Sign Language Translator
            </span>
          </div>
        </button>

        {/* Navigation Links Container */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-3 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800/80 backdrop-blur-md">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-md shadow-indigo-500/25 border border-indigo-400/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 text-[9px] font-extrabold tracking-wider">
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
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            {preferences.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>

          {/* User Profile Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-200 text-xs font-semibold transition-all"
          >
            <div className="w-6.5 h-6.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden sm:inline">{user.name}</span>
            {user.isGuest && (
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-bold">
                Guest
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
