import React, { useMemo, useState } from 'react';
import { Article, ArticleCategory, SortMode } from '../types';

interface FeedViewProps {
  articles: Article[];
  categoryFilter: 'all' | ArticleCategory;
  tagFilter?: string | null;
  bookmarkedIds: string[];
  onCategoryChange: (category: 'all' | ArticleCategory) => void;
  onTagSelect: (tag: string | null) => void;
  onOpenArticle: (slug: string) => void;
  onToggleBookmark: (id: string) => void;
}

export const FeedView: React.FC<FeedViewProps> = ({
  articles,
  categoryFilter,
  tagFilter,
  bookmarkedIds,
  onCategoryChange,
  onTagSelect,
  onOpenArticle,
  onToggleBookmark,
}) => {
  const [sortMode, setSortMode] = useState<SortMode>('latest');
  const [visibleCount, setVisibleCount] = useState<number>(4);
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem('garden_dispatch_email');
    } catch {
      return null;
    }
  });
  const [emailError, setEmailError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const thoughts = articles.filter((a) => a.category === 'thoughts').length;
    const lessons = articles.filter((a) => a.category === 'lessons').length;
    const evergreen = articles.filter((a) => a.evergreen).length;
    const latest = [...articles].sort((a, b) => b.isoDate.localeCompare(a.isoDate))[0];
    return {
      all: articles.length,
      thoughts,
      lessons,
      evergreen,
      lastCompiled: latest ? latest.shortDate : '—',
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    let list = [...articles];

    if (categoryFilter !== 'all') {
      list = list.filter((a) => a.category === categoryFilter);
    }

    if (tagFilter) {
      list = list.filter((a) => a.tags.includes(tagFilter));
    }

    if (sortMode === 'latest') {
      list.sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    } else {
      list.sort((a, b) => a.curatedRank - b.curatedRank);
    }

    return list;
  }, [articles, categoryFilter, tagFilter, sortMode]);

  const visibleArticles = filteredArticles.slice(0, visibleCount);
  const hasMore = visibleCount < filteredArticles.length;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError(null);
    setSubscribedEmail(trimmed);
    try {
      localStorage.setItem('garden_dispatch_email', trimmed);
    } catch {
      // Ignore storage failures
    }
    setEmail('');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10">
      {/* Hero / Intro Section */}
      <section className="pt-12 pb-10 flex flex-col">
        <div className="inline-flex items-center gap-2 mb-4 self-start">
          <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 uppercase tracking-wider">
            Engineering Field Journal &amp; Notes
          </span>
        </div>

        <h1 className="text-[2.25rem] sm:text-[3rem] leading-[1.15] font-bold tracking-[-0.03em] text-[#1a1c1a] dark:text-slate-50 max-w-3xl text-balance">
          Engineering notes, half-baked thoughts, and hard-won lessons.
        </h1>

        <p className="text-lg text-[#47464b] dark:text-slate-300 max-w-3xl mt-4 leading-relaxed">
          I&apos;m Jihadul Islam, a Computer Science &amp; Engineering undergrad at Daffodil
          International University working across software engineering, embedded systems, PCB
          design, and UAV development. I write here to document practical technical lessons and
          reflections on problem-solving.
        </p>

        {/* Minimal Metrics Grid / Micro Data Strip */}
        <div className="mt-8 grid grid-cols-3 gap-2 bg-[#f4f3f1] dark:bg-slate-800/80 dark:border dark:border-slate-700 p-4 rounded-lg">
          <div className="flex flex-col">
            <span className="font-mono text-xs text-[#47464b] dark:text-slate-400">
              NOTES FILED
            </span>
            <span className="text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 mt-0.5 tabular-nums">
              {counts.all}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs text-[#47464b] dark:text-slate-400">
              EVERGREEN
            </span>
            <span className="text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 mt-0.5 tabular-nums">
              {counts.evergreen}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs text-[#47464b] dark:text-slate-400">
              LAST COMPILED
            </span>
            <span className="text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 mt-0.5 tabular-nums">
              {counts.lastCompiled}
            </span>
          </div>
        </div>

        {/* Filter Controls & Sort Bar */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Filter posts by type">
            {(
              [
                { id: 'all', label: 'All', count: counts.all },
                { id: 'thoughts', label: 'Thoughts', count: counts.thoughts },
                { id: 'lessons', label: 'Lessons', count: counts.lessons },
              ] as const
            ).map((btn) => {
              const active = categoryFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onCategoryChange(btn.id);
                    setVisibleCount(4);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400 ${
                    active
                      ? 'bg-black text-white dark:bg-sky-400 dark:text-slate-900 font-semibold shadow-sm'
                      : 'bg-white dark:bg-slate-800 dark:border dark:border-slate-700 text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 hover:bg-[#efeeeb] dark:hover:bg-slate-700/60'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className="font-mono text-xs opacity-75 tabular-nums">({btn.count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto text-[#47464b] dark:text-slate-400 shrink-0">
            <span className="font-mono text-xs">SORT:</span>
            <div className="inline-flex bg-[#efeeeb] dark:bg-slate-800 dark:border dark:border-slate-700 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setSortMode('latest')}
                className={`px-2.5 py-1 rounded font-mono text-xs transition-colors whitespace-nowrap ${
                  sortMode === 'latest'
                    ? 'text-[#1a1c1a] dark:text-slate-50 bg-white dark:bg-slate-700/80 shadow-sm font-medium'
                    : 'text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100'
                }`}
              >
                Latest
              </button>
              <button
                type="button"
                onClick={() => setSortMode('curated')}
                className={`px-2.5 py-1 rounded font-mono text-xs transition-colors whitespace-nowrap ${
                  sortMode === 'curated'
                    ? 'text-[#1a1c1a] dark:text-slate-50 bg-white dark:bg-slate-700/80 shadow-sm font-medium'
                    : 'text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100'
                }`}
              >
                Curated
              </button>
            </div>
          </div>
        </div>

        {/* Active Tag Filter Banner */}
        {tagFilter && (
          <div className="mt-4 flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#f4f3f1] dark:bg-slate-800/90 border border-[#e9e8e5] dark:border-slate-700">
            <div className="flex items-center gap-2 font-mono text-xs text-[#1a1c1a] dark:text-slate-200">
              <span className="material-symbols-outlined text-[16px] text-[#0051d5] dark:text-sky-400">
                label
              </span>
              <span>
                Filtered by topic <strong className="font-semibold">{tagFilter}</strong> (
                {filteredArticles.length} {filteredArticles.length === 1 ? 'entry' : 'entries'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onTagSelect(null)}
              className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
            >
              <span>Clear</span>
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          </div>
        )}
      </section>

      {/* Article Feed Stream */}
      {visibleArticles.length === 0 ? (
        <div className="py-16 text-center border-t border-[#e9e8e5] dark:border-slate-800">
          <p className="text-base text-[#47464b] dark:text-slate-400">
            No entries match the current filter combination.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('all');
              onTagSelect(null);
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-[#e9e8e5] dark:divide-slate-800">
          {visibleArticles.map((article) => {
            const isLesson = article.category === 'lessons';
            const isBookmarked = bookmarkedIds.includes(article.id);

            return (
              <article
                key={article.id}
                className="group relative py-8 transition-colors rounded-xl px-4 -mx-4 hover:bg-white dark:hover:bg-slate-800/50 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start"
              >
                {/* Left Metadata Column on Desktop / Top Row on Mobile */}
                <div className="md:col-span-3 flex items-center md:flex-col md:items-start gap-2.5 flex-wrap pr-10 md:pr-0 md:pt-1">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[11px] font-medium tracking-wide ${
                      isLesson
                        ? 'bg-[#dbe1ff] text-[#00174b] dark:bg-blue-950/60 dark:text-blue-400 dark:border dark:border-blue-800/50'
                        : 'bg-[#e3e1ec] text-[#1a1b23] dark:bg-amber-950/60 dark:text-amber-400 dark:border dark:border-amber-800/50'
                    }`}
                  >
                    {isLesson
                      ? article.lessonNumber
                        ? `LESSON · ${article.lessonNumber}`
                        : 'LESSON'
                      : 'THOUGHT'}
                  </span>
                  <div className="flex items-center md:flex-col md:items-start gap-2 md:gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400">
                    <time dateTime={article.isoDate}>{article.date}</time>
                    <span
                      className="text-[#47464b] dark:text-slate-600 opacity-40 md:hidden"
                      aria-hidden="true"
                    >
                      /
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">schedule</span>
                      <span>{article.readTimeMinutes} min read</span>
                    </span>
                  </div>
                </div>

                {/* Right Content Column */}
                <div className="md:col-span-9 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article.slug)}
                      className="block text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0051d5] dark:focus-visible:ring-sky-400 rounded"
                    >
                      <h2 className="text-2xl font-semibold text-[#1a1c1a] dark:text-slate-50 group-hover:text-[#0051d5] dark:group-hover:text-sky-400 transition-colors tracking-[-0.02em] leading-snug text-balance">
                        {article.title}
                      </h2>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(article.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark note'}
                      title={isBookmarked ? 'Saved to bookmarks' : 'Save note'}
                      className={`absolute top-7 right-3 md:static shrink-0 p-1.5 rounded-lg transition-colors ${
                        isBookmarked
                          ? 'text-[#0051d5] dark:text-sky-400 bg-[#dbe1ff]/50 dark:bg-sky-950/60'
                          : 'text-[#47464b]/60 dark:text-slate-500 hover:text-[#1a1c1a] dark:hover:text-slate-200 hover:bg-[#efeeeb] dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          isBookmarked ? 'material-symbols-filled' : ''
                        }`}
                      >
                        bookmark
                      </span>
                    </button>
                  </div>

                  <p className="text-base text-[#47464b] dark:text-slate-300 line-clamp-2 leading-relaxed mb-4">
                    {article.excerpt}
                  </p>

                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {article.tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onTagSelect(tagFilter === tag ? null : tag)}
                          className={`font-mono text-xs px-2 py-0.5 rounded transition-colors ${
                            tagFilter === tag
                              ? 'bg-black text-white dark:bg-sky-400 dark:text-slate-900 font-medium'
                              : 'text-[#47464b] dark:text-slate-400 bg-[#f4f3f1] dark:bg-slate-800 dark:border dark:border-slate-700 hover:bg-[#e9e8e5] dark:hover:border-slate-600 dark:hover:text-slate-200'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article.slug)}
                      className="inline-flex items-center gap-1 text-sm text-[#1a1c1a] dark:text-slate-200 font-medium group-hover:text-[#0051d5] dark:group-hover:text-sky-400 group-hover:translate-x-1 transition-all whitespace-nowrap shrink-0"
                    >
                      <span>Read post</span>
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination & Digital Garden Dispatch Callout */}
      <div className="pt-8 pb-16 flex flex-col gap-8">
        <div className="flex items-center justify-between pt-2 border-t border-[#e9e8e5] dark:border-slate-800">
          <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 tabular-nums">
            Showing {visibleArticles.length} of {filteredArticles.length} published{' '}
            {filteredArticles.length === 1 ? 'entry' : 'entries'}
          </span>

          {hasMore ? (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 4)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 dark:border dark:border-slate-700 text-[#1a1c1a] dark:text-slate-200 text-sm font-medium hover:bg-[#efeeeb] dark:hover:bg-slate-700 dark:hover:border-slate-600 transition-all group whitespace-nowrap shrink-0"
            >
              <span>Older posts</span>
              <span className="material-symbols-outlined text-[16px] text-[#47464b] dark:text-slate-400 group-hover:text-[#1a1c1a] dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-transform">
                east
              </span>
            </button>
          ) : filteredArticles.length > 4 ? (
            <button
              type="button"
              onClick={() => setVisibleCount(4)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 dark:border dark:border-slate-700 text-[#47464b] dark:text-slate-300 text-sm font-medium hover:bg-[#efeeeb] dark:hover:bg-slate-700 transition-all whitespace-nowrap shrink-0"
            >
              <span>Collapse archive</span>
            </button>
          ) : null}
        </div>

        {/* Monthly Digest Subscription Block */}
        <div className="bg-[#f4f3f1] dark:bg-slate-800 dark:border dark:border-slate-700 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-lg dark:shadow-slate-950/40">
          <div className="flex flex-col max-w-lg">
            <span className="font-mono text-xs text-[#0051d5] dark:text-sky-400 uppercase font-semibold">
              Async Dispatch
            </span>
            <h3 className="text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 mt-1">
              Get raw engineering reflections
            </h3>
            <p className="text-sm text-[#47464b] dark:text-slate-300 mt-1">
              Sent monthly. No summaries or growth hacking—only architectural diagrams and honest
              lessons.
            </p>
          </div>

          {subscribedEmail ? (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#c8c5cb] dark:border-slate-700">
              <span className="material-symbols-outlined text-[18px] text-[#0051d5] dark:text-sky-400">
                check_circle
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-[#1a1c1a] dark:text-slate-100">
                  Subscribed ({subscribedEmail})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubscribedEmail(null);
                    try {
                      localStorage.removeItem('garden_dispatch_email');
                    } catch {
                      // ignore
                    }
                  }}
                  className="text-left font-mono text-[11px] text-[#47464b] dark:text-slate-400 hover:underline"
                >
                  Change email
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col gap-1.5 w-full sm:w-auto"
              noValidate
            >
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="you@domain.dev"
                  aria-label="Email address for Async Dispatch"
                  className="w-full sm:w-56 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-transparent dark:border-slate-700 rounded-lg placeholder-[#47464b]/50 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:border-sky-400 dark:focus:ring-1 dark:focus:ring-sky-400 text-[#1a1c1a] dark:text-slate-50"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-sm font-medium dark:font-semibold rounded-lg hover:opacity-90 dark:hover:bg-sky-300 transition-all whitespace-nowrap shrink-0 shadow-sm"
                >
                  Join
                </button>
              </div>
              {emailError && (
                <span className="font-mono text-[11px] text-[#ba1a1a] dark:text-red-400">
                  {emailError}
                </span>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
