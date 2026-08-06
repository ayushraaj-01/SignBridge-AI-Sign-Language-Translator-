import React from 'react';
import { Clock, CheckCircle2, Search } from 'lucide-react';

interface StabilizationBadgeProps {
  status: {
    state: 'detecting' | 'holding' | 'recognized' | 'idle';
    progress: number;
    currentSign?: string;
  };
}

export const StabilizationBadge: React.FC<StabilizationBadgeProps> = ({ status }) => {
  if (status.state === 'idle') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700 text-xs text-slate-400">
        <Search className="w-3.5 h-3.5" />
        <span>Waiting for hand sign...</span>
      </div>
    );
  }

  if (status.state === 'detecting') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/60 border border-amber-600/50 text-xs text-amber-300">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
        <span>Detecting gesture...</span>
      </div>
    );
  }

  if (status.state === 'holding') {
    return (
      <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-500/60 text-xs text-cyan-200 shadow-md">
        <Clock className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        <div className="flex items-center gap-2">
          <span>Hold sign: <strong className="text-white">{status.currentSign}</strong></span>
          <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-150"
              style={{ width: `${status.progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-xs text-emerald-300 animate-bounce">
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      <span>Recognized: <strong className="text-white font-bold">{status.currentSign}</strong></span>
    </div>
  );
};
