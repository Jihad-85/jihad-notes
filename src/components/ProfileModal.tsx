import React from 'react';
import { Article } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  articles: Article[];
  bookmarkedIds: string[];
  likedArticleIds: string[];
  isDark: boolean;
  onClose: () => void;
  onOpenArticle: (slug: string) => void;
  onRemoveBookmark: (id: string) => void;
  onToggleTheme: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  articles,
  bookmarkedIds,
  likedArticleIds,
  isDark,
  onClose,
  onOpenArticle,
  onRemoveBookmark,
  onToggleTheme,
}) => {
  if (!isOpen) return null;

  const savedArticles = articles.filter((a) => bookmarkedIds.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Reader shelf and bookmarks"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#faf9f6] dark:bg-slate-900 border border-[#c8c5cb] dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e9e8e5] dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-black dark:bg-sky-400 text-white dark:text-slate-900 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">person</span>
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1a1c1a] dark:text-slate-50 leading-tight">
                Reader Shelf
              </h2>
              <p className="font-mono text-xs text-[#47464b] dark:text-slate-400">
                Local reading progress &amp; saved notes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader shelf"
            className="p-1.5 rounded-lg text-[#47464b] dark:text-slate-400 hover:bg-[#efeeeb] dark:hover:bg-slate-800"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-[#e9e8e5] dark:border-slate-700">
              <span className="font-mono text-[11px] text-[#47464b] dark:text-slate-400 uppercase">
                Bookmarked
              </span>
              <div className="text-xl font-bold text-[#1a1c1a] dark:text-slate-50 mt-0.5 tabular-nums">
                {savedArticles.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-[#e9e8e5] dark:border-slate-700">
              <span className="font-mono text-[11px] text-[#47464b] dark:text-slate-400 uppercase">
                Appreciated
              </span>
              <div className="text-xl font-bold text-[#1a1c1a] dark:text-slate-50 mt-0.5 tabular-nums">
                {likedArticleIds.length}
              </div>
            </div>
          </div>

          {/* Saved Notes List */}
          <div>
            <h3 className="font-mono text-xs text-[#47464b] dark:text-slate-400 uppercase tracking-wider mb-2.5">
              Saved Notes
            </h3>
            {savedArticles.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#f4f3f1] dark:bg-slate-800/60 text-sm text-[#47464b] dark:text-slate-400 text-center">
                No bookmarked notes yet. Click the bookmark icon on any post to save it here.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {savedArticles.map((art) => (
                  <div
                    key={art.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 border border-[#e9e8e5] dark:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenArticle(art.slug);
                        onClose();
                      }}
                      className="text-left min-w-0 flex-1 group"
                    >
                      <div className="text-sm font-medium text-[#1a1c1a] dark:text-slate-100 group-hover:text-[#0051d5] dark:group-hover:text-sky-400 truncate">
                        {art.title}
                      </div>
                      <div className="font-mono text-[11px] text-[#47464b] dark:text-slate-400 mt-0.5">
                        {art.date} · {art.readTimeMinutes} min read
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(art.id)}
                      aria-label={`Remove ${art.title} from bookmarks`}
                      className="p-1.5 rounded-lg text-[#47464b] dark:text-slate-400 hover:text-[#ba1a1a] dark:hover:text-red-400 hover:bg-[#efeeeb] dark:hover:bg-slate-700"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Theme Preference Row */}
          <div className="pt-2 border-t border-[#e9e8e5] dark:border-slate-800 flex items-center justify-between">
            <span className="text-sm text-[#47464b] dark:text-slate-300">Reading Appearance</span>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#efeeeb] dark:bg-slate-800 text-xs font-mono text-[#1a1c1a] dark:text-slate-100 hover:bg-[#e3e2e0] dark:hover:bg-slate-700 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
              <span>{isDark ? 'Dark Slate' : 'Warm Paper'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
