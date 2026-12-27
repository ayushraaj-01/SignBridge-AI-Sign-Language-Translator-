import React, { useState } from 'react';
import {
  Video,
  BookOpen,
  ArrowRight,
  Volume2,
  Cpu,
  MessageSquare,
  Target,
  ShieldCheck,
} from 'lucide-react';
import { SignVisualizer } from '../components/learn/SignVisualizer';
import { SIGN_DICTIONARY } from '../data/signDictionary';

interface HomePageProps {
  onNavigate: (path: string, state?: any) => void;
  selectedLanguage?: 'ISL' | 'ASL';
}

const PREVIEW_SIGNS = ['HELLO', 'PEACE', 'THANK YOU', 'I LOVE YOU'] as const;

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  selectedLanguage = 'ISL',
}) => {
  const [previewSign, setPreviewSign] = useState<string>('HELLO');
  const activeSignData = SIGN_DICTIONARY.find((s) => s.name === previewSign);

  return (
    <div className="space-y-20 sm:space-y-24 pb-8">
      {/* First Viewport: Split Hero + Interactive Mechanism Preview */}
      <section className="pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clear thesis & direct action */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--text)] tracking-tight leading-[1.1]">
              Sign language to speech, right in your browser.
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Translate {selectedLanguage} hand signs into editable sentences and natural spoken audio in real time. Built for everyday conversations between Deaf, hard-of-hearing, and hearing speakers.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('/translate')}
                className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors"
              >
                <Video className="w-4 h-4" />
                <span>Start Translating</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('/learn')}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[var(--accent-text)]" />
                <span>Browse Dictionary</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pt-2 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" />
              <span>
                Processed locally via MediaPipe and Web Speech API. Video never leaves your device.
              </span>
            </div>
          </div>

          {/* Right: Interactive Hand Gesture & Landmark Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Gesture &amp; Landmark Preview
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {activeSignData?.category || 'Greeting'}
                </span>
              </div>

              <SignVisualizer
                signName={previewSign}
                width={380}
                height={240}
                showToggle={true}
                showSkeletonByDefault={true}
                className="w-full"
              />

              {/* Sign Selector Tabs */}
              <div className="grid grid-cols-4 gap-1.5 mt-3">
                {PREVIEW_SIGNS.map((name) => {
                  const active = previewSign === name;
                  return (
                    <button
                      key={name}
                      onClick={() => setPreviewSign(name)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors truncate ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                          : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              {activeSignData && (
                <p className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed">
                  {activeSignData.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline Overview */}
      <section className="pt-10 border-t border-[var(--border)]">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[var(--text)]">
            How translation works
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Four stages run continuously inside your browser tab.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Camera input',
              desc: 'Captures live hand movement through standard browser webcam permissions.',
              icon: Video,
            },
            {
              title: 'Landmark tracking',
              desc: 'MediaPipe maps 21 3D hand joint coordinates per frame for posture geometry.',
              icon: Cpu,
            },
            {
              title: 'Sentence builder',
              desc: 'Stabilizes held signs to prevent duplicate words and constructs editable text.',
              icon: MessageSquare,
            },
            {
              title: 'Spoken voice',
              desc: 'Reads completed phrases aloud using customizable Web Speech synthesis.',
              icon: Volume2,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
              >
                <Icon className="w-5 h-5 text-[var(--accent-text)] mb-3" />
                <h3 className="text-base font-bold text-[var(--text)] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workspace Modes */}
      <section className="pt-10 border-t border-[var(--border)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[var(--accent-text)] mb-2">
                <MessageSquare className="w-4 h-4" />
                <span className="text-xs font-semibold">Split Communicator</span>
              </div>
              <h3 className="text-xl font-bold text-[var(--text)] mb-2">
                Two-Way Conversation
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                One person signs to the camera while the other speaks into a microphone. Both sides see a shared transcript with instant audio playback.
              </p>
            </div>
            <div>
              <button
                onClick={() => onNavigate('/conversation')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors"
              >
                <span>Open Conversation Mode</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[var(--accent-text)] mb-2">
                <Target className="w-4 h-4" />
                <span className="text-xs font-semibold">Reference &amp; Feedback</span>
              </div>
              <h3 className="text-xl font-bold text-[var(--text)] mb-2">
                Dictionary &amp; Live Practice
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Study ISL and ASL hand positions across common categories, then test your signs against the camera for immediate landmark feedback.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('/learn')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors"
              >
                <span>Explore Dictionary</span>
              </button>
              <button
                onClick={() => onNavigate('/practice')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] transition-colors"
              >
                <span>Practice Signs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
