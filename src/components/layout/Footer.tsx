import React from 'react';
import { ShieldCheck, Heart, Cpu, Code2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-lg font-black text-white mb-2 flex items-center gap-2">
              <span>SignBridge</span>
              <span className="text-xs px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                v1.0 College Capstone
              </span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 max-w-md">
              Real-time AI-powered sign language to text and speech translator. Designed to bridge the communication gap for Deaf, hard-of-hearing, and non-speaking individuals using browser-based hand landmark tracking.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Camera feed processed 100% locally. Zero video uploads.</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              AI Stack & Architecture
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-brand-400" />
                <span>MediaPipe Vision Hand Tasks</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Web Speech API (TTS & STT)</span>
              </li>
              <li>21 Hand Landmark Vector Pipeline</li>
              <li>ISL & ASL Gesture Classifier</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Accessibility & Ethics
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>High-Contrast Mode Support</li>
              <li>Dynamic Typography Scaling</li>
              <li>Local Storage Data Sovereignty</li>
              <li>Privacy-First WebRTC Processing</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} SignBridge Project. Built for inclusive communication.</p>
          <p className="flex items-center gap-1">
            <span>Designed with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for Accessibility & College Capstone Demo</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
