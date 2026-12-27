import React, { useState } from 'react';
import { X, User, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../../types';
import { historyService } from '../../services/historyService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUserUpdate: (profile: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onUserUpdate,
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      id: 'usr_' + Date.now(),
      name: name || 'SignBridge User',
      email: email || 'user@signbridge.local',
      isGuest: false,
      savedTranslationsCount: user.savedTranslationsCount,
      practiceScore: user.practiceScore,
    };

    historyService.saveProfile(updated);
    onUserUpdate(updated);
    setMsg('Profile updated locally.');
    setTimeout(() => {
      setMsg(null);
      onClose();
    }, 1200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-xl">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-lg bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 id="auth-modal-title" className="text-lg font-bold text-[var(--text)]">
              {user.isGuest ? 'Profile Setup' : user.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {user.isGuest ? 'Saved locally in your browser' : user.email}
            </p>
          </div>
        </div>

        {msg && (
          <div className="mb-4 p-3 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success)] text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <button
            type="submit"
            className="btn-primary w-full py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            {isLogin ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{isLogin ? 'Sign In' : 'Create Profile'}</span>
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between text-xs">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[var(--accent-text)] hover:underline font-medium"
          >
            {isLogin ? 'Need a profile? Create one' : 'Already have one? Sign in'}
          </button>

          <button
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
