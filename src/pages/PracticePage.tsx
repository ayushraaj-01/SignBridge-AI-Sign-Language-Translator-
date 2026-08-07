import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Target, CheckCircle2, RefreshCw, Trophy, Flame, ArrowRight } from 'lucide-react';
import { CameraFeed } from '../components/camera/CameraFeed';
import { SignVisualizer } from '../components/learn/SignVisualizer';
import { SIGN_DICTIONARY } from '../data/signDictionary';
import { DetectedSign, UserPreferences } from '../types';
import { gestureClassifier } from '../services/gestureClassifier';

interface PracticePageProps {
  preferences: UserPreferences;
  initialTarget?: string;
}

export const PracticePage: React.FC<PracticePageProps> = ({
  preferences,
  initialTarget = 'HELLO',
}) => {
  const [currentTargetIndex, setCurrentTargetIndex] = useState(() => {
    const foundIdx = SIGN_DICTIONARY.findIndex((s) => s.name === initialTarget);
    return foundIdx >= 0 ? foundIdx : 0;
  });

  const [score, setScore] = useState(120);
  const [streak, setStreak] = useState(3);
  const [feedback, setFeedback] = useState<{
    isMatch: boolean;
    msg: string;
  } | null>(null);

  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const targetSign = SIGN_DICTIONARY[currentTargetIndex];
  const targetSignRef = useRef(targetSign);

  useEffect(() => {
    targetSignRef.current = targetSign;
  }, [targetSign]);

  const handleNextPrompt = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    gestureClassifier.resetCooldown();
    setFeedback(null);
    setCurrentTargetIndex((prev) => (prev + 1) % SIGN_DICTIONARY.length);
  };

  const isSignMatch = (detectedName: string, targetName: string) => {
    const d = detectedName.toLowerCase().trim();
    const t = targetName.toLowerCase().trim();
    if (d === t) return true;

    const dParts = d.split('/').map((s) => s.trim());
    const tParts = t.split('/').map((s) => s.trim());

    for (const dp of dParts) {
      for (const tp of tParts) {
        if (dp === tp || dp.includes(tp) || tp.includes(dp)) {
          return true;
        }
      }
    }

    // Open-hand gestures equivalence (HELLO, PLEASE, STOP, THANK YOU)
    const openHandSigns = ['hello', 'please', 'stop', 'thank you'];
    const isTargetOpenHand = openHandSigns.some((s) => t.includes(s));
    const isDetectedOpenHand = openHandSigns.some((s) => d.includes(s));

    if (isTargetOpenHand && isDetectedOpenHand) {
      return true;
    }

    return false;
  };

  const handleSignDetected = (detected: DetectedSign) => {
    const activeTarget = targetSignRef.current;
    if (isSignMatch(detected.name, activeTarget.name)) {
      setFeedback({
        isMatch: true,
        msg: `✓ Excellent! You matched "${activeTarget.name}"!`,
      });
      setScore((prev) => prev + 25);
      setStreak((prev) => prev + 1);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      autoAdvanceTimerRef.current = setTimeout(() => {
        handleNextPrompt();
      }, 1200);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <Target className="w-7 h-7 text-brand-400" />
            <span>AI Practice Mode</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Show the requested sign to the camera. The AI will evaluate your hand landmarks in real time.
          </p>
        </div>

        {/* Gamification Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-amber-300">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>{score} PTS</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-rose-300">
            <Flame className="w-4 h-4 text-rose-400" />
            <span>{streak} STREAK</span>
          </div>
        </div>
      </div>

      {/* Main Practice Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Target Card Prompt (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400 block mb-2">
              Target Challenge #{currentTargetIndex + 1}
            </span>

            <h2 className="text-4xl font-black text-white mb-4 tracking-wide">
              {targetSign.name}
            </h2>

            <div className="mb-4">
              <SignVisualizer
                signName={targetSign.name}
                height={200}
                showToggle={false}
                showSkeletonByDefault={false}
              />
            </div>

            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              {targetSign.description}
            </p>

            <button
              onClick={handleNextPrompt}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
            >
              <span>Skip / Next Sign</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`p-4 rounded-2xl border text-xs flex items-start gap-3 shadow-lg transition-all animate-bounce ${
                feedback.isMatch
                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                  : 'bg-amber-950/90 border-amber-500 text-amber-200'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm mb-1">
                  {feedback.isMatch ? 'Sign Recognized!' : 'Adjustment Required'}
                </p>
                <p>{feedback.msg}</p>
              </div>
            </div>
          )}
        </div>

        {/* Live Camera Feed Evaluation (7 cols) */}
        <div className="lg:col-span-7">
          <CameraFeed
            onSignDetected={handleSignDetected}
            language={preferences.selectedLanguage}
            isHighContrast={preferences.highContrast}
            defaultShowSkeleton={false}
          />
        </div>
      </div>
    </div>
  );
};
