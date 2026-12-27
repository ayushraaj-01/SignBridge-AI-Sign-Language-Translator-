import { TranslationHistoryItem, UserPreferences, UserProfile } from '../types';

const HISTORY_KEY = 'signbridge_translation_history';
const PREFS_KEY = 'signbridge_user_preferences';
const USER_KEY = 'signbridge_user_profile';
const THEME_V2_KEY = 'signbridge_theme_default_v2';

export const defaultPreferences: UserPreferences = {
  theme: 'light',
  fontSize: 'normal',
  selectedLanguage: 'ISL',
  autoSpeak: false,
  speechRate: 1.0,
  speechPitch: 1.0,
  speechVolume: 1.0,
  selectedVoice: null,
  cameraDeviceId: null,
  highContrast: false,
};

export const defaultProfile: UserProfile = {
  id: 'guest_101',
  name: 'Guest User',
  email: 'guest@signbridge.ai',
  isGuest: true,
  savedTranslationsCount: 0,
  practiceScore: 120,
};

class HistoryService {
  getHistory(): TranslationHistoryItem[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveTranslation(rawSigns: string[], translatedSentence: string, language: 'ISL' | 'ASL'): TranslationHistoryItem {
    const history = this.getHistory();
    const newItem: TranslationHistoryItem = {
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      timestamp: Date.now(),
      rawSigns,
      translatedSentence,
      language,
      isFavorite: false,
    };

    const updated = [newItem, ...history];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));

    // Update user saved count
    const profile = this.getProfile();
    profile.savedTranslationsCount = updated.length;
    this.saveProfile(profile);

    return newItem;
  }

  deleteItem(id: string): TranslationHistoryItem[] {
    const history = this.getHistory().filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    const profile = this.getProfile();
    profile.savedTranslationsCount = history.length;
    this.saveProfile(profile);

    return history;
  }

  toggleFavorite(id: string): TranslationHistoryItem[] {
    const history = this.getHistory().map((item) =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return history;
  }

  clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
    const profile = this.getProfile();
    profile.savedTranslationsCount = 0;
    this.saveProfile(profile);
  }

  // --- Preferences ---
  getPreferences(): UserPreferences {
    try {
      const data = localStorage.getItem(PREFS_KEY);
      const parsed = data ? { ...defaultPreferences, ...JSON.parse(data) } : defaultPreferences;
      if (!localStorage.getItem(THEME_V2_KEY)) {
        localStorage.setItem(THEME_V2_KEY, '1');
        parsed.theme = 'light';
        localStorage.setItem(PREFS_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch {
      return defaultPreferences;
    }
  }

  savePreferences(prefs: Partial<UserPreferences>): UserPreferences {
    const current = this.getPreferences();
    const updated = { ...current, ...prefs };
    localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
    return updated;
  }

  // --- Profile ---
  getProfile(): UserProfile {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : defaultProfile;
    } catch {
      return defaultProfile;
    }
  }

  saveProfile(profile: UserProfile) {
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
  }
}

export const historyService = new HistoryService();
