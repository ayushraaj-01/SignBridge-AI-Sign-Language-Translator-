import React, { useEffect, useState } from 'react';
import { Volume2, Sliders, Play, Pause, Square } from 'lucide-react';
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
    <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-[var(--accent-text)]" />
          <h4 className="text-xs font-semibold text-[var(--text)]">
            Text-to-Speech
          </h4>
        </div>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
            showSettings
              ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Voice Settings</span>
        </button>
      </div>

      {/* Main Playback Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={handleSpeak}
          disabled={!textToSpeak.trim()}
          className="btn-primary flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-white font-semibold text-xs transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Speak Aloud</span>
        </button>

        {isSpeaking && (
          <>
            <button
              onClick={handlePause}
              className="p-2 rounded-lg bg-[var(--warning)] text-white hover:opacity-90 transition-opacity"
              title="Pause"
              aria-label="Pause speech"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleStop}
              className="p-2 rounded-lg bg-[var(--danger)] text-white hover:opacity-90 transition-opacity"
              title="Stop"
              aria-label="Stop speech"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        <label className="flex items-center gap-2 ml-auto cursor-pointer text-xs text-[var(--text-secondary)] select-none">
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => onAutoSpeakChange && onAutoSpeakChange(e.target.checked)}
            className="rounded border-[var(--border-strong)] accent-[var(--accent)]"
          />
          <span>Auto-speak words</span>
        </label>
      </div>

      {/* Expandable Voice Configuration */}
      {showSettings && (
        <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="col-span-1 sm:col-span-2">
            <label className="block text-[var(--text-secondary)] font-medium mb-1">
              Voice
            </label>
            <select
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const found = voices.find((v) => v.name === e.target.value);
                if (found) setSelectedVoice(found);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[var(--text-secondary)] mb-1">
              <span>Speed</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--text)]">{rate}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[var(--text-secondary)] mb-1">
              <span>Pitch</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--text)]">{pitch}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <div className="flex justify-between text-[var(--text-secondary)] mb-1">
              <span>Volume</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--text)]">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
