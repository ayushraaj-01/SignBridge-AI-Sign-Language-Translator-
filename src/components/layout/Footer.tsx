import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] py-10 mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[var(--border)]">
          <div>
            <h4 className="text-base font-bold text-[var(--text)] mb-2">
              SignBridge
            </h4>
            <p className="text-xs leading-relaxed max-w-sm">
              Browser-based sign language to text and speech translator built for Deaf, hard-of-hearing, and non-speaking communication.
            </p>
          </div>

          <div>
            <h5 className="text-xs font-semibold text-[var(--text)] mb-2.5">
              Technology
            </h5>
            <ul className="space-y-1.5 text-xs">
              <li>MediaPipe 21-point hand landmark tracking</li>
              <li>Web Speech API (Text-to-Speech &amp; Speech-to-Text)</li>
              <li>ISL &amp; ASL gesture classification</li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-semibold text-[var(--text)] mb-2.5">
              Privacy &amp; Accessibility
            </h5>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-center gap-1.5 text-[var(--success)] font-medium">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Camera and speech stay local in your browser</span>
              </li>
              <li>High-contrast mode &amp; text size scaling</li>
              <li>Local-only translation history storage</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between text-xs gap-4">
          <p>© {new Date().getFullYear()} SignBridge</p>
          <p>Zero video uploads · Runs locally</p>
        </div>
      </div>
    </footer>
  );
};
