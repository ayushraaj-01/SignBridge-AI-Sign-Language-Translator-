import React from 'react';
import {
  Video,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Zap,
  Volume2,
  Cpu,
  Sparkles,
  MessageSquare,
  CheckCircle2,
  Target,
} from 'lucide-react';
import { SignVisualizer } from '../components/learn/SignVisualizer';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-24 sm:space-y-36 pb-16">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 overflow-hidden">
        {/* Ambient Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[750px] h-[400px] bg-gradient-to-tr from-indigo-600/25 via-cyan-500/20 to-sky-400/15 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-indigo-500/40 text-indigo-300 text-xs font-semibold mb-8 backdrop-blur-xl shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>AI-Powered Real-Time Sign Language Translation</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.15] mb-8">
            Let Every Hand{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-sky-300 drop-shadow-md">
              Be Heard.
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed mb-12">
            Real-time sign language translation that turns hand gestures into text and spoken audio. Empowering Deaf, hard-of-hearing, and non-speaking individuals to communicate effortlessly with anyone.
          </p>

          {/* Primary CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-5 mb-20">
            <button
              onClick={() => onNavigate('/translate')}
              className="flex items-center gap-3 px-9 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-600 hover:from-indigo-600 hover:to-cyan-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 transition-all transform hover:scale-105 active:scale-95"
            >
              <Video className="w-5 h-5" />
              <span>Start Translating</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('how-it-works');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 px-9 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-bold text-sm backdrop-blur-xl transition-all"
            >
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <span>How It Works</span>
            </button>
          </div>

          {/* Animated Hand Landmark Demo Visualizer */}
          <div className="max-w-2xl mx-auto p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between mb-4 px-2 text-xs">
              <span className="text-slate-400 font-medium">Live Gesture Tracking Preview</span>
              <span className="text-emerald-400 font-mono font-bold">21 Landmarks • 60 FPS</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              <SignVisualizer signName="HELLO" width={240} height={190} />
              <SignVisualizer signName="PEACE" width={240} height={190} />
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section: Sign -> AI -> Text -> Voice */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-brand-400 uppercase tracking-widest block mb-2">
            Seamless Communication Pipeline
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            How SignBridge Translates
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Camera Input',
              desc: 'Device camera captures hand signs and finger movements using WebRTC getUserMedia API.',
              icon: Video,
              color: 'text-brand-400',
            },
            {
              step: '02',
              title: 'MediaPipe AI',
              desc: 'Extracts 21 3D hand joint landmarks per frame with sub-millimeter precision.',
              icon: Cpu,
              color: 'text-cyan-400',
            },
            {
              step: '03',
              title: 'Text Builder',
              desc: 'Geometric classifier & ML model converts gesture patterns into words & full sentences.',
              icon: MessageSquare,
              color: 'text-accent-400',
            },
            {
              step: '04',
              title: 'Spoken Voice',
              desc: 'Web Speech API reads the translation aloud with natural text-to-speech voice controls.',
              icon: Volume2,
              color: 'text-emerald-400',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-brand-500/40 transition-all duration-300 backdrop-blur-xl group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black text-slate-700 group-hover:text-brand-400 transition-colors">
                    {item.step}
                  </span>
                  <div className={`p-3 rounded-2xl bg-slate-950 border border-slate-800 ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Modules Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-slate-900/90 to-slate-950 border border-slate-800/80 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-accent-400 uppercase tracking-widest block mb-2">
                Designed for Deaf & Hearing Interaction
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-6">
                Two-Way Conversation & Interactive Learning
              </h2>

              <ul className="space-y-4 mb-8 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Two-Way Conversation Mode:</strong> Deaf user signs to camera while hearing user speaks into mic for real-time STT transcript.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Sign Dictionary & Cards:</strong> Explore ISL & ASL signs categorized by Greetings, Emergency, Food, Numbers & Everyday phrases.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>AI Practice Trainer:</strong> Practice signing against the camera and receive instant landmark accuracy feedback.
                  </span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => onNavigate('/conversation')}
                  className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all"
                >
                  Try Two-Way Conversation
                </button>
                <button
                  onClick={() => onNavigate('/learn')}
                  className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
                >
                  Explore Dictionary
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
                <Target className="w-8 h-8 text-brand-400 mb-3" />
                <h4 className="font-bold text-white text-sm mb-1">AI Practice Mode</h4>
                <p className="text-xs text-slate-400">Validate hand accuracy against expected landmarks.</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
                <ShieldCheck className="w-8 h-8 text-emerald-400 mb-3" />
                <h4 className="font-bold text-white text-sm mb-1">Zero Video Storage</h4>
                <p className="text-xs text-slate-400">All frame analysis happens locally in your browser.</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
                <Zap className="w-8 h-8 text-amber-400 mb-3" />
                <h4 className="font-bold text-white text-sm mb-1">Stabilization</h4>
                <p className="text-xs text-slate-400">Filters noisy frames and prevents duplicate word spam.</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
                <BookOpen className="w-8 h-8 text-accent-400 mb-3" />
                <h4 className="font-bold text-white text-sm mb-1">ISL & ASL Models</h4>
                <p className="text-xs text-slate-400">Supports Indian and American Sign Language gesture sets.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
