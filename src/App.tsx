import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AccessibilityBar } from './components/common/AccessibilityBar';
import { AuthModal } from './components/common/AuthModal';
import { HomePage } from './pages/HomePage';
import { TranslatePage } from './pages/TranslatePage';
import { ConversationPage } from './pages/ConversationPage';
import { LearnPage } from './pages/LearnPage';
import { PracticePage } from './pages/PracticePage';
import { HistoryPage } from './pages/HistoryPage';
import { historyService } from './services/historyService';
import type { UserPreferences, UserProfile } from './types';

export function App() {
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [routeState, setRouteState] = useState<any>(null);
  const [user, setUser] = useState<UserProfile>(() => historyService.getProfile());
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    historyService.getPreferences()
  );
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const handleNavigate = (path: string, state?: any) => {
    setCurrentPath(path);
    if (state) setRouteState(state);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdatePreferences = (updated: Partial<UserPreferences>) => {
    const newPrefs = historyService.savePreferences(updated);
    setPreferences(newPrefs);
  };

  // Dynamic Theme & Font Scaling Synchronization
  useEffect(() => {
    const root = document.documentElement;

    // Theme switching: dark vs light
    if (preferences.theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      document.body.classList.add('light-mode');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      document.body.classList.remove('light-mode');
    }

    // High contrast mode
    if (preferences.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Typography scaling
    if (preferences.fontSize === 'large') {
      root.classList.add('font-scale-large');
      root.classList.remove('font-scale-xlarge');
    } else if (preferences.fontSize === 'xlarge') {
      root.classList.add('font-scale-xlarge');
      root.classList.remove('font-scale-large');
    } else {
      root.classList.remove('font-scale-large', 'font-scale-xlarge');
    }
  }, [preferences]);

  const isLight = preferences.theme === 'light';

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
        isLight ? 'bg-slate-50 text-slate-900 light-mode' : 'bg-slate-950 text-slate-100 dark'
      }`}
    >
      {/* Accessibility Bar */}
      <AccessibilityBar
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
      />

      {/* Main Navbar */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-12">
        {currentPath === '/' && <HomePage onNavigate={handleNavigate} />}
        {currentPath === '/translate' && (
          <TranslatePage preferences={preferences} />
        )}
        {currentPath === '/conversation' && (
          <ConversationPage preferences={preferences} />
        )}
        {currentPath === '/learn' && <LearnPage onNavigate={handleNavigate} />}
        {currentPath === '/practice' && (
          <PracticePage
            preferences={preferences}
            initialTarget={routeState?.targetSign || 'HELLO'}
          />
        )}
        {currentPath === '/history' && <HistoryPage />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onUserUpdate={(u) => setUser(u)}
      />
    </div>
  );
}

export default App;
