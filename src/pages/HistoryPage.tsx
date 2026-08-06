import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Search, Trash2, Copy, Volume2, Star, Download, Sparkles, Check } from 'lucide-react';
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
    if (confirm('Are you sure you want to clear your entire translation history?')) {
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
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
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
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <HistoryIcon className="w-7 h-7 text-brand-400" />
            <span>Translation History</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            View and manage your saved sign language translation sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportJSON}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export JSON</span>
              </button>

              <button
                onClick={handleClearAll}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-700 text-rose-300 text-xs font-semibold transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search saved translations..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-brand-500"
        />
      </div>

      {/* History Items List */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all shadow-xl backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30 text-[10px] font-bold">
                  {item.language}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white leading-snug">
                &quot;{item.translatedSentence}&quot;
              </h3>

              {/* Raw Signs tokens */}
              <div className="flex flex-wrap gap-1.5">
                {item.rawSigns.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800 text-[11px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleSpeak(item.translatedSentence)}
                title="Speak Aloud"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-brand-400 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleCopy(item.id, item.translatedSentence)}
                title="Copy Text"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                onClick={() => handleToggleFavorite(item.id)}
                title="Toggle Favorite"
                className={`p-2.5 rounded-xl border transition-colors ${
                  item.isFavorite
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                <Star className="w-4 h-4 fill-current" />
              </button>

              <button
                onClick={() => handleDelete(item.id)}
                title="Delete Item"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl">
            <Sparkles className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">No Saved Translations</h3>
            <p className="text-xs text-slate-400">
              Translations saved from the Live Translator page will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
