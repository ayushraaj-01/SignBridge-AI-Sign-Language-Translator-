import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Volume2,
  ListOrdered,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CameraFeed } from '../components/camera/CameraFeed';
import { SignVisualizer } from '../components/learn/SignVisualizer';
import { SIGN_DICTIONARY } from '../data/signDictionary';
import { DetectedSign, UserPreferences } from '../types';
import { gestureClassifier } from '../services/gestureClassifier';
import { speechService } from '../services/speechService';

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

  const [completedCount, setCompletedCount] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(true);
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
  const steps = targetSign.steps && targetSign.steps.length > 0
    ? targetSign.steps
    : [targetSign.description];

  useEffect(() => {
    targetSignRef.current = targetSign;
    setActiveStep(0);
  }, [targetSign]);

  const handleSelectPrompt = (index: number) => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    gestureClassifier.resetCooldown();
    setFeedback(null);
    setActiveStep(0);
    setCurrentTargetIndex(index);
  };

  const handleNextPrompt = () => {
    handleSelectPrompt((currentTargetIndex + 1) % SIGN_DICTIONARY.length);
  };

  const handlePrevPrompt = () => {
    handleSelectPrompt(
      (currentTargetIndex - 1 + SIGN_DICTIONARY.length) % SIGN_DICTIONARY.length
    );
  };

  const handleSpeakTutorial = () => {
    const text = `${targetSign.name}. ${steps.map((step, i) => `Step ${i + 1}: ${step}`).join(' ')}`;
    speechService.speak(text);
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
        msg: `Matched "${activeTarget.name}". Moving to the next sign.`,
      });
      setCompletedCount((prev) => prev + 1);

      try {
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { y: 0.6 },
        });
      } catch {}

      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      autoAdvanceTimerRef.current = setTimeout(() => {
        handleNextPrompt();
      }, 1200);
    }
  };

  const languageNote =
    preferences.selectedLanguage === 'ISL'
      ? targetSign.islEquivalent
      : targetSign.aslEquivalent;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Practice Mode
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Follow the step-by-step procedure to form each sign, then verify it with your camera.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
          <label className="flex items-center gap-2">
            <span className="font-medium text-[var(--text-muted)]">Sign:</span>
            <select
              value={currentTargetIndex}
              onChange={(e) => handleSelectPrompt(Number(e.target.value))}
              aria-label="Choose sign to practice"
              className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-semibold text-xs focus:outline-none focus:border-[var(--accent)]"
            >
              {SIGN_DICTIONARY.map((s, idx) => (
                <option key={s.id} value={idx}>
                  {idx + 1}. {s.name}
                </option>
              ))}
            </select>
          </label>

          <span className="tabular-nums px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
            Matched this session:{' '}
            <strong className="text-[var(--accent-text)]">{completedCount}</strong>
          </span>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Target Sign + Step-by-Step Tutorial (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  {targetSign.category} · {targetSign.difficulty}
                </span>
                <h2 className="text-2xl font-bold text-[var(--text)] mt-0.5">
                  {targetSign.name}
                </h2>
              </div>

              <button
                onClick={handleSpeakTutorial}
                title="Read step-by-step tutorial aloud"
                aria-label="Read step-by-step tutorial aloud"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-medium text-[var(--text)] transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>Listen</span>
              </button>
            </div>

            <SignVisualizer
              signName={targetSign.name}
              width={360}
              height={200}
              showToggle={true}
              showSkeletonByDefault={false}
              className="w-full"
            />

            {/* Step-by-Step Tutorial */}
            <div className="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text)]">
                  <ListOrdered className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>Step-by-Step Procedure</span>
                </div>

                <button
                  onClick={() => setShowAllSteps((v) => !v)}
                  className="text-[11px] font-semibold text-[var(--accent-text)] hover:underline"
                >
                  {showAllSteps ? 'Guided (1 by 1)' : 'Show All Steps'}
                </button>
              </div>

              {showAllSteps ? (
                <ol className="space-y-2.5">
                  {steps.map((stepText, idx) => {
                    const isCurrent = idx === activeStep;
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => setActiveStep(idx)}
                          className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors ${
                            isCurrent
                              ? 'bg-[var(--surface)] border-[var(--accent-border)]'
                              : 'bg-transparent border-transparent hover:bg-[var(--surface)]/60'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                              isCurrent
                                ? 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--surface-3)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {stepText}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                    <span className="block text-[11px] font-semibold text-[var(--accent-text)] mb-1 tabular-nums">
                      Step {activeStep + 1} of {steps.length}
                    </span>
                    <p className="text-sm text-[var(--text)] leading-relaxed">
                      {steps[activeStep]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                      disabled={activeStep === 0}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] disabled:opacity-40 text-xs font-medium text-[var(--text)]"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev Step</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveStep((s) => Math.min(steps.length - 1, s + 1))
                      }
                      disabled={activeStep === steps.length - 1}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] disabled:opacity-40 text-xs font-medium text-[var(--text)]"
                    >
                      <span>Next Step</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Language-specific note & tips */}
              {languageNote && (
                <div className="pt-2.5 border-t border-[var(--border)] text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text)]">
                    {preferences.selectedLanguage} note:
                  </strong>{' '}
                  {languageNote}
                </div>
              )}

              {targetSign.tips.length > 0 && (
                <div className="text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text-secondary)]">Checklist:</strong>{' '}
                  {targetSign.tips.join(' · ')}
                </div>
              )}
            </div>

            {/* Sign Navigation */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={handlePrevPrompt}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--text)] font-semibold text-xs transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Sign</span>
              </button>
              <button
                onClick={handleNextPrompt}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--text)] font-semibold text-xs transition-colors"
              >
                <span>Next Sign</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
                feedback.isMatch
                  ? 'bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--success)]'
                  : 'bg-[var(--warning-soft)] border-[var(--warning-border)] text-[var(--warning)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm mb-0.5">
                  {feedback.isMatch ? 'Sign Recognized' : 'Adjust Hand Position'}
                </p>
                <p>{feedback.msg}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Camera Feed (7 cols) */}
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
