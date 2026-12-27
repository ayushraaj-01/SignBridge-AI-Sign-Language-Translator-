export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

export interface HandResults {
  landmarks: Landmark[][];
  handedness: Array<{ score: number; index: number; categoryName: string; displayName: string }>;
}

export interface DetectedSign {
  name: string;
  category: 'Greeting' | 'Emergency' | 'Daily' | 'Question' | 'Number' | 'Expression' | 'Custom';
  confidence?: number;
  timestamp: number;
  handUsed?: 'Left' | 'Right' | 'Both';
  description?: string;
}

export interface TranslationHistoryItem {
  id: string;
  timestamp: number;
  rawSigns: string[];
  translatedSentence: string;
  language: 'ISL' | 'ASL';
  isFavorite?: boolean;
}

export interface SignCardData {
  id: string;
  name: string;
  category: string;
  description: string;
  aslEquivalent?: string;
  islEquivalent?: string;
  steps?: string[];
  tips: string[];
  imageUrl?: string;
  landmarksPattern?: Landmark[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'high-contrast';
  fontSize: 'normal' | 'large' | 'xlarge';
  selectedLanguage: 'ISL' | 'ASL';
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  speechVolume: number;
  selectedVoice: string | null;
  cameraDeviceId: string | null;
  highContrast: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
  savedTranslationsCount: number;
  practiceScore: number;
}

export interface PracticeTarget {
  signName: string;
  category: string;
  hints: string;
  difficulty: string;
}
