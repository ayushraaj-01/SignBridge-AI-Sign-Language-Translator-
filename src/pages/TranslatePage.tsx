import React, { useState } from 'react';
import { CameraFeed } from '../components/camera/CameraFeed';
import { TranslationPanel } from '../components/translation/TranslationPanel';
import type { DetectedSign, UserPreferences } from '../types';

interface TranslatePageProps {
  preferences: UserPreferences;
}

export const TranslatePage: React.FC<TranslatePageProps> = ({ preferences }) => {
  const [detectedSign, setDetectedSign] = useState<DetectedSign | null>(null);
  const [lastRecognizedSign, setLastRecognizedSign] = useState<DetectedSign | undefined>(undefined);
  const [status, setStatus] = useState<{
    state: 'detecting' | 'holding' | 'recognized' | 'idle';
    progress: number;
    currentSign?: string;
  }>({ state: 'idle', progress: 0 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Live Sign Translator
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Show a hand sign to the camera and hold briefly to append it to your sentence.
          </p>
        </div>

        <div className="text-xs font-medium text-[var(--text-secondary)] px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
          Model:{' '}
          <strong className="text-[var(--accent-text)]">
            {preferences.selectedLanguage === 'ISL'
              ? 'Indian Sign Language (ISL)'
              : 'American Sign Language (ASL)'}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <CameraFeed
            onSignDetected={setDetectedSign}
            onSignRecognized={setLastRecognizedSign}
            onStatusUpdate={setStatus}
            language={preferences.selectedLanguage}
            isHighContrast={preferences.highContrast}
          />
        </div>

        <div className="lg:col-span-5 h-full">
          <TranslationPanel
            detectedSign={detectedSign}
            onSignRecognized={lastRecognizedSign}
            language={preferences.selectedLanguage}
            isHighContrast={preferences.highContrast}
            status={status}
          />
        </div>
      </div>
    </div>
  );
};
