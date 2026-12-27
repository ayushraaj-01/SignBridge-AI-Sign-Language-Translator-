import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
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

  useEffect(() => {
    const root = document.documentElement;

    if (preferences.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }

    if (preferences.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {currentPath === '/' && (
          <HomePage
            onNavigate={handleNavigate}
            selectedLanguage={preferences.selectedLanguage}
          />
        )}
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

      <Footer />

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
