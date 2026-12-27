import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Search, Trash2, Copy, Volume2, Star, Download, Check } from 'lucide-react';
import { TranslationHistoryItem } from '../types';
import { historyService } from '../services/historyService';
import { speechService } from '../services/speechService';

export const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setHistory(historyService.getHistory());
  }, []);

  const handleDelete = (id: string) => {
    const updated = historyService.deleteItem(id);
    setHistory(updated);
  };

  const handleToggleFavorite = (id: string) => {
    const updated = historyService.toggleFavorite(id);
    setHistory(updated);
  };

  const handleClearAll = () => {
    if (confirm('Clear your entire saved translation history?')) {
      historyService.clearHistory();
      setHistory([]);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    speechService.speak(text);
  };

  const handleExportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `signbridge_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filtered = history.filter(
    (item) =>
      item.translatedSentence.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.rawSigns.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Translation History
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Saved sentences stored locally in your browser.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--danger-soft)] hover:opacity-90 border border-[var(--danger-border)] text-[var(--danger)] text-xs font-semibold transition-opacity"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search saved translations..."
          aria-label="Search saved translations"
          className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="tabular-nums">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
                <span>·</span>
                <span className="font-semibold text-[var(--accent-text)]">
                  {item.language}
                </span>
              </div>

              <h3 className="text-base font-bold text-[var(--text)] leading-snug">
                &ldquo;{item.translatedSentence}&rdquo;
              </h3>

              <div className="flex flex-wrap gap-1.5">
                {item.rawSigns.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)] border border-[var(--border)] text-xs font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleSpeak(item.translatedSentence)}
                title="Speak Aloud"
                aria-label="Speak Aloud"
                className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--accent-text)] transition-colors"
              >
                <Volume2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleCopy(item.id, item.translatedSentence)}
                title="Copy Text"
                aria-label="Copy Text"
                className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--text-secondary)] transition-colors"
              >
                {copiedId === item.id ? (
                  <Check className="w-4 h-4 text-[var(--success)]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => handleToggleFavorite(item.id)}
                title="Toggle Favorite"
                aria-label="Toggle Favorite"
                className={`p-2 rounded-lg border transition-colors ${
                  item.isFavorite
                    ? 'bg-[var(--warning-soft)] border-[var(--warning-border)] text-[var(--warning)]'
                    : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => handleDelete(item.id)}
                title="Delete Item"
                aria-label="Delete Item"
                className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--danger-soft)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-14 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
            <HistoryIcon className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2.5" />
            <h3 className="text-base font-bold text-[var(--text)] mb-1">
              No Saved Translations
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Save a translated sentence from the Translate page to see it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
