import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Sliders, Play, Pause, Square } from 'lucide-react';
import { speechService } from '../../services/speechService';

interface SpeechControlsProps {
  textToSpeak: string;
  onAutoSpeakChange?: (enabled: boolean) => void;
  autoSpeak?: boolean;
}

export const SpeechControls: React.FC<SpeechControlsProps> = ({
  textToSpeak,
  onAutoSpeakChange,
  autoSpeak = false,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  useEffect(() => {
    const updateVoices = () => {
      const available = speechService.getVoices();
      setVoices(available);
      if (available.length > 0 && !selectedVoice) {
        // Prefer en-US or en-IN voices
        const preferred =
          available.find((v) => v.lang.includes('en-IN') || v.lang.includes('en-US')) ||
          available[0];
        setSelectedVoice(preferred);
      }
    };

    updateVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const handleSpeak = () => {
    if (!textToSpeak.trim()) return;
    setIsSpeaking(true);
    speechService.speak(textToSpeak, {
      voice: selectedVoice,
      rate,
      pitch,
      volume,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handlePause = () => {
    speechService.pauseSpeaking();
    setIsSpeaking(false);
  };

  const handleStop = () => {
    speechService.stopSpeaking();
    setIsSpeaking(false);
  };

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-4 backdrop-blur-md">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-brand-400" />
          <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            Text-to-Speech Engine
          </h4>
        </div>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
            showSettings
              ? 'bg-brand-500/20 border-brand-500/50 text-brand-300'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Voice Settings</span>
        </button>
      </div>

      {/* Main Playback Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={handleSpeak}
          disabled={!textToSpeak.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-xs shadow-lg shadow-emerald-600/25 transition-all active:scale-95"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Speak Aloud</span>
        </button>

        {isSpeaking && (
          <>
            <button
              onClick={handlePause}
              className="p-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white transition-colors"
              title="Pause"
            >
              <Pause className="w-4 h-4" />
            </button>
            <button
              onClick={handleStop}
              className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-colors"
              title="Stop"
            >
              <Square className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Auto Speak Checkbox */}
        <label className="flex items-center gap-2 ml-auto cursor-pointer text-xs text-slate-300 select-none">
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => onAutoSpeakChange && onAutoSpeakChange(e.target.checked)}
            className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500"
          />
          <span>Auto-speak new words</span>
        </label>
      </div>

      {/* Expandable Voice Configuration Drawer */}
      {showSettings && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Voice Dropdown */}
          <div className="col-span-1 sm:col-span-2">
            <label className="block text-slate-400 mb-1">Select Voice:</label>
            <select
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const found = voices.find((v) => v.name === e.target.value);
                if (found) setSelectedVoice(found);
              }}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-brand-500"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Speed Rate Slider */}
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Speech Speed:</span>
              <span className="font-mono font-semibold text-slate-200">{rate}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-brand-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Pitch Slider */}
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Pitch:</span>
              <span className="font-mono font-semibold text-slate-200">{pitch}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full accent-brand-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Volume Slider */}
          <div className="col-span-1 sm:col-span-2">
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Volume:</span>
              <span className="font-mono font-semibold text-slate-200">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
