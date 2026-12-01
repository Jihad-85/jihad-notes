import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Article } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  articles: Article[];
  onClose: () => void;
  onSelectArticle: (slug: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  articles,
  onClose,
  onSelectArticle,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles.slice(0, 6);
    return articles.filter((a) => {
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [articles, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        onSelectArticle(results[selectedIndex].slug);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose, onSelectArticle]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-20 sm:pt-28 px-4 bg-black/40 dark:bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search notes"
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#faf9f6] dark:bg-slate-900 border border-[#c8c5cb] dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e9e8e5] dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="material-symbols-outlined text-[20px] text-[#47464b] dark:text-slate-400">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, topics, or #tags..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#1a1c1a] dark:text-slate-100 placeholder-[#47464b]/60 dark:placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#efeeeb] dark:bg-slate-800 text-[#47464b] dark:text-slate-400 border border-[#c8c5cb] dark:border-slate-700"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto divide-y divide-[#e9e8e5] dark:divide-slate-800/80">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-sm text-[#47464b] dark:text-slate-400">
                No notes found matching <span className="font-mono">"{query}"</span>
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    onSelectArticle(item.slug);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'bg-[#efeeeb] dark:bg-slate-800'
                      : 'hover:bg-[#f4f3f1] dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#47464b] dark:text-slate-400 mb-1">
                      <span
                        className={
                          item.category === 'lessons'
                            ? 'text-[#0051d5] dark:text-sky-400 font-semibold'
                            : 'text-[#1a1c1a] dark:text-amber-400 font-semibold'
                        }
                      >
                        {item.category === 'lessons'
                          ? `LESSON ${item.lessonNumber ?? ''}`
                          : 'THOUGHT'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.readTimeMinutes} min</span>
                    </div>
                    <div className="text-sm font-semibold text-[#1a1c1a] dark:text-slate-100 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#47464b] dark:text-slate-400 truncate mt-0.5">
                      {item.tags.join(' ')}
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-[#47464b] dark:text-slate-400 shrink-0 mt-1">
                    arrow_forward
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 bg-[#f4f3f1] dark:bg-slate-800/70 border-t border-[#e9e8e5] dark:border-slate-800 flex items-center justify-between font-mono text-[11px] text-[#47464b] dark:text-slate-400">
          <span>↑↓ Navigate · Enter Open</span>
          <span className="tabular-nums">{results.length} matching</span>
        </div>
      </div>
    </div>
  );
};
