import React, { useState, useRef, useEffect } from 'react';
import {
  Hand,
  Video,
  MessageCircle,
  BookOpen,
  Target,
  History,
  User,
  Sun,
  Moon,
  SlidersHorizontal,
  Eye,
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
  const [isDisplayOpen, setIsDisplayOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const navItems = [
    { label: 'Home', path: '/', icon: Hand },
    { label: 'Translate', path: '/translate', icon: Video },
    { label: 'Conversation', path: '/conversation', icon: MessageCircle },
    { label: 'Learn', path: '/learn', icon: BookOpen },
    { label: 'Practice', path: '/practice', icon: Target },
    { label: 'History', path: '/history', icon: History },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsDisplayOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDisplayOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isDark = preferences.theme === 'dark';

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 text-left shrink-0 rounded-lg focus-visible:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center">
            <Hand className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight text-[var(--text)]">
            SignBridge
          </span>
        </button>

        {/* Primary Nav (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--surface-2)] text-[var(--text)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* ISL / ASL Switch */}
          <div
            role="group"
            aria-label="Sign Language Model"
            className="hidden sm:flex items-center p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"
          >
            {(['ISL', 'ASL'] as const).map((lang) => {
              const active = preferences.selectedLanguage === lang;
              return (
                <button
                  key={lang}
                  onClick={() => onUpdatePreferences({ selectedLanguage: lang })}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Display & Accessibility Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              onClick={() => setIsDisplayOpen((v) => !v)}
              aria-expanded={isDisplayOpen}
              aria-label="Display and accessibility settings"
              title="Display & Accessibility"
              className={`p-2 rounded-lg border transition-colors ${
                isDisplayOpen || preferences.highContrast || preferences.fontSize !== 'normal'
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {isDisplayOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-lg z-50 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[var(--text)] mb-2">
                    Sign Language
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['ISL', 'ASL'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => onUpdatePreferences({ selectedLanguage: lang })}
                        className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                          preferences.selectedLanguage === lang
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                            : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                        }`}
                      >
                        {lang === 'ISL' ? 'ISL (India)' : 'ASL (US)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[var(--text)] mb-2">
                    Text Size
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { key: 'normal', label: 'Default' },
                        { key: 'large', label: 'Large' },
                        { key: 'xlarge', label: 'XL' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => onUpdatePreferences({ fontSize: opt.key })}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          preferences.fontSize === opt.key
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                            : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                    <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>High Contrast</span>
                  </div>
                  <button
                    role="switch"
                    aria-checked={preferences.highContrast}
                    onClick={() =>
                      onUpdatePreferences({ highContrast: !preferences.highContrast })
                    }
                    className={`w-9 h-5 rounded-full transition-colors p-0.5 ${
                      preferences.highContrast
                        ? 'bg-[var(--accent)]'
                        : 'bg-[var(--surface-3)] border border-[var(--border)]'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        preferences.highContrast ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() =>
              onUpdatePreferences({ theme: isDark ? 'light' : 'dark' })
            }
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors text-xs font-medium"
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
            <span className="hidden lg:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {/* Profile Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-2)] text-[var(--text)] text-xs font-semibold transition-colors"
          >
            <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="hidden sm:inline">{user.name}</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 flex items-center gap-1 overflow-x-auto custom-scrollbar"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--surface-2)] text-[var(--text)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
