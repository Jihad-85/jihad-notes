import React, { useState } from 'react';
import { AUTHOR_PORTRAIT_URL } from '../data/articles';
import { ArticleCategory, ViewState } from '../types';

interface HeaderProps {
  view: ViewState;
  isDark: boolean;
  savedCount: number;
  onNavigateFeed: (category: 'all' | ArticleCategory) => void;
  onNavigateAbout: () => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  view,
  isDark,
  savedCount,
  onNavigateFeed,
  onNavigateAbout,
  onOpenSearch,
  onToggleTheme,
  onOpenProfile,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [profileAvatarError, setProfileAvatarError] = useState(false);

  const activeNav =
    view.kind === 'about'
      ? 'about'
      : view.kind === 'feed'
        ? view.categoryFilter
        : null;

  const navItems: Array<{
    key: 'all' | 'thoughts' | 'lessons' | 'about';
    label: string;
    onClick: () => void;
  }> = [
    { key: 'all', label: 'All Posts', onClick: () => onNavigateFeed('all') },
    { key: 'thoughts', label: 'Thoughts', onClick: () => onNavigateFeed('thoughts') },
    { key: 'lessons', label: 'Lessons', onClick: () => onNavigateFeed('lessons') },
    { key: 'about', label: 'About', onClick: onNavigateAbout },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#faf9f6]/90 dark:bg-slate-900/85 backdrop-blur-md border-b border-[#e9e8e5] dark:border-slate-800 transition-colors">
      <div className="h-16 max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between gap-6">
        {/* Left: Brand Logo + Title */}
        <div className="flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateFeed('all')}
            className="flex items-center gap-3.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400 rounded-lg"
            aria-label="Jihadul Islam Home"
          >
            {!logoError ? (
              <img
                src={AUTHOR_PORTRAIT_URL}
                alt="Jihadul Islam"
                onError={() => setLogoError(true)}
                className="h-8 w-8 rounded-full object-cover object-top grayscale contrast-105 ring-1 ring-[#c8c5cb] dark:ring-slate-700 transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="h-8 w-8 rounded-full border border-[#c8c5cb] dark:border-slate-700 bg-[#f4f3f1] dark:bg-slate-800 flex items-center justify-center font-mono text-xs font-bold text-[#1a1c1a] dark:text-slate-100">
                JI
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-lg font-semibold tracking-tight leading-none text-[#1a1c1a] dark:text-slate-50 whitespace-nowrap">
                Jihadul Islam
              </span>
              <span className="font-mono text-[11px] text-[#47464b] dark:text-slate-400 uppercase tracking-wider mt-1 whitespace-nowrap">
                Jihad&apos;s Notes
              </span>
            </div>
          </button>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className={`h-full inline-flex items-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400 ${
                  isActive
                    ? 'text-[#1a1c1a] dark:text-slate-50 font-semibold text-base border-b-2 border-black dark:border-sky-400'
                    : 'text-sm text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 border-b-2 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Theme Toggle, Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search notes"
            className="flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 rounded-lg text-[#47464b] dark:text-slate-400 hover:border-[#1a1c1a] dark:hover:border-slate-500 hover:text-[#1a1c1a] dark:hover:text-slate-100 transition-all group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            <span className="hidden sm:inline text-sm text-[#47464b] dark:text-slate-400 group-hover:text-[#1a1c1a] dark:group-hover:text-slate-200">
              Search notes...
            </span>
            <kbd className="hidden sm:inline font-mono text-[11px] bg-[#efeeeb] dark:bg-slate-900 px-1.5 py-0.5 rounded text-[#47464b] dark:text-slate-400 border border-[#c8c5cb] dark:border-slate-700">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400 ${
              isDark
                ? 'text-amber-300 hover:bg-slate-800 hover:text-amber-200'
                : 'text-[#47464b] hover:bg-[#e9e8e5] hover:text-[#1a1c1a]'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                isDark ? 'material-symbols-filled' : ''
              }`}
            >
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Reader profile and saved notes"
            title="Saved notes & profile"
            className="relative w-8 h-8 rounded-full bg-black dark:bg-sky-400 flex items-center justify-center hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400"
          >
            {!profileAvatarError ? (
              <img
                src={AUTHOR_PORTRAIT_URL}
                alt="Jihadul Islam"
                onError={() => setProfileAvatarError(true)}
                className="w-full h-full rounded-full object-cover object-top ring-1 ring-[#c8c5cb] dark:ring-slate-700"
              />
            ) : (
              <span className="material-symbols-outlined text-white dark:text-slate-900 text-[18px]">
                person
              </span>
            )}
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#0051d5] dark:bg-amber-400 text-white dark:text-slate-900 font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                {savedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Sub-Nav */}
      <div className="md:hidden border-t border-[#e9e8e5] dark:border-slate-800 px-4 flex items-center gap-4 overflow-x-auto h-10">
        {navItems.map((item) => {
          const isActive = activeNav === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className={`h-full inline-flex items-center text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-black dark:border-sky-400 text-[#1a1c1a] dark:text-slate-50 font-semibold'
                  : 'border-transparent text-[#47464b] dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
