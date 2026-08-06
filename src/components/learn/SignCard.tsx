import React from 'react';
import { Volume2, PlayCircle, Info, Sparkles } from 'lucide-react';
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

  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'greetings':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'emergency':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'questions':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'food & drink':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      default:
        return 'bg-brand-500/20 text-brand-300 border-brand-500/30';
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 hover:border-brand-500/50 transition-all duration-300 shadow-xl backdrop-blur-xl flex flex-col justify-between group">
      <div>
        {/* Top Bar: Category & Difficulty */}
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getCategoryColor(sign.category)}`}>
            {sign.category}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {sign.difficulty}
          </span>
        </div>

        {/* Title & Speak Audio */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-black text-white group-hover:text-brand-300 transition-colors flex items-center gap-2">
            <span>{sign.name}</span>
          </h3>

          <button
            onClick={handleSpeak}
            title="Listen to Sign Name"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-brand-400 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Hand Landmark Visualizer Diagram */}
        <div className="mb-4">
          <SignVisualizer signName={sign.name} height={160} />
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {sign.description}
        </p>

        {/* Tips list */}
        {sign.tips && sign.tips.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1.5">
              <Info className="w-3 h-3 text-cyan-400" />
              <span>Key Finger Tips:</span>
            </span>
            <ul className="space-y-1">
              {sign.tips.map((tip, idx) => (
                <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                  <span className="text-brand-400 font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Practice Button CTA */}
      <button
        onClick={() => onPracticeClick && onPracticeClick(sign.name)}
        className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-xs font-semibold shadow-lg shadow-brand-500/20 transition-all transform active:scale-95"
      >
        <PlayCircle className="w-4 h-4" />
        <span>Practice Sign Live</span>
      </button>
    </div>
  );
};
