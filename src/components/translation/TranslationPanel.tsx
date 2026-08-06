import React, { useState, useEffect } from 'react';
import { Copy, Trash2, RotateCcw, BookmarkPlus, Check, MessageSquareText, Sparkles, Volume2 } from 'lucide-react';
import { SpeechControls } from './SpeechControls';
import { StabilizationBadge } from './StabilizationBadge';
import { speechService } from '../../services/speechService';
import { historyService } from '../../services/historyService';
import { DetectedSign } from '../../types';

interface TranslationPanelProps {
  detectedSign: DetectedSign | null;
  onSignRecognized?: DetectedSign;
  language?: 'ISL' | 'ASL';
  isHighContrast?: boolean;
  status: {
    state: 'detecting' | 'holding' | 'recognized' | 'idle';
    progress: number;
    currentSign?: string;
  };
}

export const TranslationPanel: React.FC<TranslationPanelProps> = ({
  detectedSign,
  onSignRecognized,
  language = 'ISL',
  isHighContrast = false,
  status,
}) => {
  const [signList, setSignList] = useState<string[]>([]);
  const [currentSentence, setCurrentSentence] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false);

  // Append new recognized sign to sentence
  useEffect(() => {
    if (onSignRecognized) {
      setSignList((prev) => [...prev, onSignRecognized.name]);
      setCurrentSentence((prev) => {
        const space = prev.length > 0 ? ' ' : '';
        const updated = prev + space + capitalizeWord(onSignRecognized.name);

        if (autoSpeak) {
          speechService.speak(onSignRecognized.name);
        }
        return updated;
      });
    }
  }, [onSignRecognized]);

  const capitalizeWord = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleUndo = () => {
    if (signList.length === 0) return;
    const updatedList = signList.slice(0, -1);
    setSignList(updatedList);
    setCurrentSentence(updatedList.map((s) => capitalizeWord(s)).join(' '));
  };

  const handleClear = () => {
    setSignList([]);
    setCurrentSentence('');
    setSaved(false);
  };

  const handleCopy = () => {
    if (!currentSentence) return;
    navigator.clipboard.writeText(currentSentence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!currentSentence.trim()) return;
    historyService.saveTranslation(signList, currentSentence, language);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div
      className={`rounded-2xl border p-5 transition-all duration-300 flex flex-col justify-between h-full ${
        isHighContrast
          ? 'bg-black border-yellow-400 text-white'
          : 'bg-slate-900/90 border-slate-700/60 shadow-2xl backdrop-blur-xl'
      }`}
    >
      <div>
        {/* Top Header & Status Indicator */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-brand-400" />
            <h3 className="font-bold text-base text-white tracking-wide">Live Translation</h3>
          </div>
          <StabilizationBadge status={status} />
        </div>

        {/* Live Detected Sign Banner */}
        <div className="mb-5 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Current Gesture Stream
          </span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-accent-300">
              {detectedSign ? detectedSign.name : '—'}
            </span>
            {detectedSign && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                {detectedSign.category} ({detectedSign.confidence}%)
              </span>
            )}
          </div>
        </div>

        {/* Progressive Sign Sequence Tokens */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            Recognized Sign Sequence:
          </span>
          <div className="flex flex-wrap gap-2 min-h-[42px] p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 items-center">
            {signList.length === 0 ? (
              <span className="text-xs text-slate-500 italic">No signs registered yet...</span>
            ) : (
              signList.map((sign, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-brand-900/60 to-slate-800 border border-brand-500/40 text-xs font-medium text-brand-200 shadow-sm"
                >
                  <Sparkles className="w-3 h-3 text-brand-400" />
                  <span>{sign}</span>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Editable Sentence Output Area */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Translated Sentence:
            </label>
            <span className="text-[11px] text-slate-400">Click to edit manually</span>
          </div>

          <textarea
            value={currentSentence}
            onChange={(e) => setCurrentSentence(e.target.value)}
            placeholder="Translation sentence will build here automatically as you sign..."
            rows={3}
            className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white font-sans text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 resize-none shadow-inner"
          />
        </div>

        {/* Quick Action Toolbar Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            onClick={handleCopy}
            disabled={!currentSentence}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-medium transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            onClick={handleUndo}
            disabled={signList.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo Sign</span>
          </button>

          <button
            onClick={handleClear}
            disabled={!currentSentence}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Clear</span>
          </button>

          <button
            onClick={handleSave}
            disabled={!currentSentence.trim()}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ml-auto ${
              saved
                ? 'bg-emerald-600 text-white'
                : 'bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-50 shadow-md'
            }`}
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
            <span>{saved ? 'Saved to History' : 'Save Translation'}</span>
          </button>
        </div>
      </div>

      {/* Speech Controls Synthesis */}
      <SpeechControls
        textToSpeak={currentSentence}
        autoSpeak={autoSpeak}
        onAutoSpeakChange={setAutoSpeak}
      />
    </div>
  );
};
