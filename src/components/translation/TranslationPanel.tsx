import React, { useState, useEffect } from 'react';
import { Copy, Trash2, RotateCcw, BookmarkPlus, Check, MessageSquareText } from 'lucide-react';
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
  status,
}) => {
  const [signList, setSignList] = useState<string[]>([]);
  const [currentSentence, setCurrentSentence] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(false);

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
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-[var(--accent-text)]" />
            <h3 className="font-bold text-base text-[var(--text)]">Live Translation</h3>
          </div>
          <StabilizationBadge status={status} />
        </div>

        {/* Current Gesture */}
        <div className="mb-4 p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
          <span className="text-xs font-medium text-[var(--text-muted)] block mb-1">
            Current gesture
          </span>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xl font-bold text-[var(--text)]">
              {detectedSign ? detectedSign.name : '—'}
            </span>
            {detectedSign && (
              <span className="text-xs font-semibold text-[var(--accent-text)]">
                {detectedSign.category}
              </span>
            )}
          </div>
        </div>

        {/* Sign Sequence */}
        <div className="mb-4">
          <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
            Recognized signs
          </span>
          <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] items-center">
            {signList.length === 0 ? (
              <span className="text-xs text-[var(--text-muted)]">
                Hold a sign briefly to append it here.
              </span>
            ) : (
              signList.map((sign, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
                >
                  {sign}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Editable Sentence Output */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="translated-sentence" className="text-xs font-semibold text-[var(--text-secondary)]">
              Translated sentence
            </label>
            <span className="text-xs text-[var(--text-muted)]">Editable</span>
          </div>

          <textarea
            id="translated-sentence"
            value={currentSentence}
            onChange={(e) => setCurrentSentence(e.target.value)}
            placeholder="Your sentence builds here as you sign..."
            rows={3}
            className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)] resize-none"
          />
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button
            onClick={handleCopy}
            disabled={!currentSentence}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] disabled:opacity-45 text-[var(--text)] text-xs font-medium transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleUndo}
            disabled={signList.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] disabled:opacity-45 text-[var(--text)] text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            onClick={handleClear}
            disabled={!currentSentence}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] disabled:opacity-45 text-[var(--danger)] text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            onClick={handleSave}
            disabled={!currentSentence.trim()}
            className={`btn-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ml-auto ${
              saved
                ? 'bg-[var(--success)] text-white'
                : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white disabled:opacity-45'
            }`}
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <SpeechControls
        textToSpeak={currentSentence}
        autoSpeak={autoSpeak}
        onAutoSpeakChange={setAutoSpeak}
      />
    </div>
  );
};
