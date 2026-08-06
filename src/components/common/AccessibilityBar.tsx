import React from 'react';
import { Sun, Moon, Eye, Type, ShieldCheck } from 'lucide-react';
import { UserPreferences } from '../../types';

interface AccessibilityBarProps {
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  return (
    <div className="bg-slate-950 border-b border-slate-800 text-xs py-2 px-4 flex flex-wrap items-center justify-between gap-3 text-slate-300">
      {/* Privacy Badge */}
      <div className="flex items-center gap-2 text-emerald-400 font-medium">
        <ShieldCheck className="w-4 h-4" />
        <span>Your camera & speech are processed 100% locally in your browser.</span>
      </div>

      {/* Accessibility Controls */}
      <div className="flex items-center gap-4">
        {/* High Contrast Toggle */}
        <button
          onClick={() =>
            onUpdatePreferences({ highContrast: !preferences.highContrast })
          }
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
            preferences.highContrast
              ? 'bg-yellow-400 text-black border-yellow-500 font-bold'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
          }`}
          title="Toggle High-Contrast Accessibility Mode"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>High Contrast</span>
        </button>

        {/* Font Size Adjuster */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-0.5">
          <span className="px-2 text-slate-400 flex items-center gap-1">
            <Type className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold">Text Size</span>
          </span>
          <button
            onClick={() => onUpdatePreferences({ fontSize: 'normal' })}
            className={`px-2 py-0.5 rounded text-xs ${
              preferences.fontSize === 'normal'
                ? 'bg-brand-500 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            A
          </button>
          <button
            onClick={() => onUpdatePreferences({ fontSize: 'large' })}
            className={`px-2 py-0.5 rounded text-sm ${
              preferences.fontSize === 'large'
                ? 'bg-brand-500 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            A+
          </button>
          <button
            onClick={() => onUpdatePreferences({ fontSize: 'xlarge' })}
            className={`px-2 py-0.5 rounded text-base ${
              preferences.fontSize === 'xlarge'
                ? 'bg-brand-500 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            A++
          </button>
        </div>

        {/* Language Model Selector */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
          <span className="text-slate-400 text-[10px] uppercase font-bold">Model:</span>
          <select
            value={preferences.selectedLanguage}
            onChange={(e) =>
              onUpdatePreferences({ selectedLanguage: e.target.value as 'ISL' | 'ASL' })
            }
            className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
          >
            <option value="ISL" className="bg-slate-900">ISL (Indian Sign Language)</option>
            <option value="ASL" className="bg-slate-900">ASL (American Sign Language)</option>
          </select>
        </div>
      </div>
    </div>
  );
};
