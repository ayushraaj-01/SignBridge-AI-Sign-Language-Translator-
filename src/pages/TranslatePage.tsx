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

  const handleSignDetected = (sign: DetectedSign) => {
    setDetectedSign(sign);
  };

  const handleSignRecognized = (sign: DetectedSign) => {
    setLastRecognizedSign(sign);
  };

  const handleStatusUpdate = (newStatus: {
    state: 'detecting' | 'holding' | 'recognized' | 'idle';
    progress: number;
    currentSign?: string;
  }) => {
    setStatus(newStatus);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Title & Language Model Picker */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Live AI Sign Translator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Position your hand in front of the camera. The AI will recognize signs, construct sentences, and speak them aloud.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <span className="text-slate-400 font-medium">Active Sign Language:</span>
          <span className="font-bold text-brand-400">
            {preferences.selectedLanguage === 'ISL'
              ? 'Indian Sign Language (ISL)'
              : 'American Sign Language (ASL)'}
          </span>
        </div>
      </div>

      {/* Two-Column Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Camera Feed with AI Overlay (7 cols) */}
        <div className="lg:col-span-7">
          <CameraFeed
            onSignDetected={handleSignDetected}
            onSignRecognized={handleSignRecognized}
            onStatusUpdate={handleStatusUpdate}
            language={preferences.selectedLanguage}
            isHighContrast={preferences.highContrast}
          />
        </div>

        {/* Right Column: Sentence Builder & Speech Panel (5 cols) */}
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
