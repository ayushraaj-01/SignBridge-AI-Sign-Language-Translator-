import React, { useState } from 'react';
import { Search, BookOpen } from 'lucide-react';
import { SIGN_DICTIONARY } from '../data/signDictionary';
import { SignCard } from '../components/learn/SignCard';

interface LearnPageProps {
  onNavigate: (path: string, state?: any) => void;
}

export const LearnPage: React.FC<LearnPageProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Greetings',
    'Emergency',
    'Daily Communication',
    'Food & Drink',
    'Questions',
    'Everyday Expressions',
  ];

  const filteredSigns = SIGN_DICTIONARY.filter((sign) => {
    const matchesSearch =
      sign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sign.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sign.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      sign.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const handlePracticeSign = (signName: string) => {
    onNavigate('/practice', { targetSign: signName });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Sign Dictionary
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Browse supported ISL &amp; ASL signs, hand positions, and practice tips.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search signs..."
            aria-label="Search signs"
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSigns.map((sign) => (
          <SignCard key={sign.id} sign={sign} onPracticeClick={handlePracticeSign} />
        ))}
      </div>

      {filteredSigns.length === 0 && (
        <div className="text-center py-14 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
          <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2.5" />
          <h3 className="text-base font-bold text-[var(--text)] mb-1">
            No matching signs
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Try clearing your search query or selecting All categories.
          </p>
        </div>
      )}
    </div>
  );
};
