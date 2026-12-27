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
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--text-muted)]">
        <Search className="w-3.5 h-3.5" />
        <span>Waiting</span>
      </div>
    );
  }

  if (status.state === 'detecting') {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-border)] text-xs text-[var(--warning)] font-medium">
        <span className="w-2 h-2 rounded-full bg-[var(--warning)]" />
        <span>Detecting</span>
      </div>
    );
  }

  if (status.state === 'holding') {
    return (
      <div className="flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--accent-text)] font-medium">
        <Clock className="w-3.5 h-3.5" />
        <div className="flex items-center gap-2">
          <span>
            Hold <strong className="text-[var(--text)]">{status.currentSign}</strong>
          </span>
          <div className="w-14 h-1.5 bg-[var(--surface-3)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-150"
              style={{ width: `${status.progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--success-soft)] border border-[var(--success-border)] text-xs text-[var(--success)] font-medium">
      <CheckCircle2 className="w-3.5 h-3.5" />
      <span>
        Added <strong>{status.currentSign}</strong>
      </span>
    </div>
  );
};
