import React from 'react';
import { Volume2, PlayCircle } from 'lucide-react';
import { SignCardData } from '../../types';
import { SignVisualizer } from './SignVisualizer';
import { speechService } from '../../services/speechService';

interface SignCardProps {
  sign: SignCardData;
  onPracticeClick?: (signName: string) => void;
}

export const SignCard: React.FC<SignCardProps> = ({ sign, onPracticeClick }) => {
  const handleSpeak = () => {
    speechService.speak(sign.name);
  };

  return (
    <article className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-5 flex flex-col justify-between transition-colors hover:border-[var(--border-strong)] shadow-xs">
      <div>
        {/* Meta line */}
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2.5">
          <span className="font-semibold text-[var(--accent-text)]">
            {sign.category}
          </span>
          <span>{sign.difficulty}</span>
        </div>

        {/* Title & Audio */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-[var(--text)] tracking-tight">
            {sign.name}
          </h3>

          <button
            onClick={handleSpeak}
            aria-label={`Pronounce ${sign.name}`}
            title="Listen to sign name"
            className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Visual */}
        <div className="mb-4">
          <SignVisualizer signName={sign.name} width={320} height={180} className="w-full" />
        </div>

        {/* Description */}
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
          {sign.description}
        </p>

        {/* Tips */}
        {sign.tips && sign.tips.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
            <span className="block text-xs font-semibold text-[var(--text)] mb-1.5">
              Hand Form Tips
            </span>
            <ul className="space-y-1">
              {sign.tips.map((tip, idx) => (
                <li key={idx} className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                  <span className="text-[var(--accent-text)] font-bold">·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Practice Button */}
      <button
        onClick={() => onPracticeClick && onPracticeClick(sign.name)}
        className="btn-primary w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors"
      >
        <PlayCircle className="w-4 h-4" />
        <span>Practice Sign Live</span>
      </button>
    </article>
  );
};
