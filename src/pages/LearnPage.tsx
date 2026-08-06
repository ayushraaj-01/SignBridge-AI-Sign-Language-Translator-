import React, { useState } from 'react';
import { Search, Filter, BookOpen, Sparkles } from 'lucide-react';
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
    <div className="space-y-8 pb-12">
      {/* Title & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-brand-400" />
            <span>Sign Language Dictionary</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Learn common ISL & ASL signs, finger positions, and 21-landmark hand gesture patterns.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sign by name or word..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-2">
          <Filter className="w-3.5 h-3.5" />
          <span>Category:</span>
        </span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Sign Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSigns.map((sign) => (
          <SignCard key={sign.id} sign={sign} onPracticeClick={handlePracticeSign} />
        ))}
      </div>

      {filteredSigns.length === 0 && (
        <div className="text-center py-16 bg-slate-900/60 border border-slate-800 rounded-2xl">
          <Sparkles className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No Signs Found</h3>
          <p className="text-xs text-slate-400">Try adjusting your search query or category filter.</p>
        </div>
      )}
    </div>
  );
};
