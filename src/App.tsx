import { useEffect, useMemo, useState } from 'react';
import { AboutArchiveView } from './components/AboutArchiveView';
import { ArticleReaderView } from './components/ArticleReaderView';
import { FeedView } from './components/FeedView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProfileModal } from './components/ProfileModal';
import { SearchModal } from './components/SearchModal';
import { ContactModal, RssModal } from './components/UtilityModals';
import { ARTICLES } from './data/articles';
import { ArticleCategory, ArticleComment, TopicSlug, ViewState } from './types';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<ViewState>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#article=')) {
      const slug = hash.replace('#article=', '');
      if (ARTICLES.some((a) => a.slug === slug)) {
        return { kind: 'article', slug };
      }
    }
    if (hash === '#about') return { kind: 'about', topicFilter: 'all' };
    if (hash === '#thoughts') return { kind: 'feed', categoryFilter: 'thoughts' };
    if (hash === '#lessons') return { kind: 'feed', categoryFilter: 'lessons' };
    return { kind: 'feed', categoryFilter: 'all' };
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('garden_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readStoredJson<string[]>('garden_bookmarks', [])
  );
  const [likedArticleIds, setLikedArticleIds] = useState<string[]>(() =>
    readStoredJson<string[]>('garden_liked_articles', [])
  );
  const [likedCommentIds, setLikedCommentIds] = useState<string[]>(() =>
    readStoredJson<string[]>('garden_liked_comments', [])
  );
  const [extraComments, setExtraComments] = useState<Record<string, ArticleComment[]>>(() =>
    readStoredJson<Record<string, ArticleComment[]>>('garden_extra_comments', {})
  );
  const [extraReplies, setExtraReplies] = useState<
    Record<string, NonNullable<ArticleComment['replies']>>
  >(() =>
    readStoredJson<Record<string, NonNullable<ArticleComment['replies']>>>(
      'garden_extra_replies',
      {}
    )
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [rssOpen, setRssOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('garden_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Global Cmd+K / Ctrl+K shortcut for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL hash for back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#article=')) {
        const slug = hash.replace('#article=', '');
        if (ARTICLES.some((a) => a.slug === slug)) {
          setView({ kind: 'article', slug });
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
      }
      if (hash === '#about') {
        setView({ kind: 'about', topicFilter: 'all' });
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (hash === '#thoughts') {
        setView({ kind: 'feed', categoryFilter: 'thoughts' });
        return;
      }
      if (hash === '#lessons') {
        setView({ kind: 'feed', categoryFilter: 'lessons' });
        return;
      }
      setView({ kind: 'feed', categoryFilter: 'all' });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const persistState = <T,>(key: string, value: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  };

  const navigateToFeed = (categoryFilter: 'all' | ArticleCategory, tagFilter?: string | null) => {
    setView({ kind: 'feed', categoryFilter, tagFilter: tagFilter ?? null });
    window.location.hash = categoryFilter === 'all' ? '' : `#${categoryFilter}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAbout = (topicFilter: TopicSlug = 'all') => {
    setView({ kind: 'about', topicFilter });
    window.location.hash = '#about';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToArticle = (slug: string) => {
    setView({ kind: 'article', slug });
    window.location.hash = `#article=${slug}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persistState('garden_bookmarks', next);
      return next;
    });
  };

  const toggleArticleLike = (id: string) => {
    setLikedArticleIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persistState('garden_liked_articles', next);
      return next;
    });
  };

  const toggleCommentLike = (commentId: string) => {
    setLikedCommentIds((prev) => {
      const next = prev.includes(commentId)
        ? prev.filter((x) => x !== commentId)
        : [...prev, commentId];
      persistState('garden_liked_comments', next);
      return next;
    });
  };

  const handleAddComment = (articleId: string, author: string, role: string, body: string) => {
    const initials = author
      .replace(/^@/, '')
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

    const newComment: ArticleComment = {
      id: `c-${Date.now()}`,
      author,
      initials: initials || 'RD',
      role,
      timeAgo: 'Just now',
      datetime: new Date().toISOString().slice(0, 10),
      body,
      likes: 0,
    };

    setExtraComments((prev) => {
      const next = {
        ...prev,
        [articleId]: [newComment, ...(prev[articleId] ?? [])],
      };
      persistState('garden_extra_comments', next);
      return next;
    });
  };

  const handleAddReply = (commentId: string, author: string, role: string, body: string) => {
    const initials = author
      .replace(/^@/, '')
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

    const newReply = {
      id: `r-${Date.now()}`,
      author,
      initials: initials || 'RD',
      role,
      timeAgo: 'Just now',
      body,
      likes: 0,
    };

    setExtraReplies((prev) => {
      const next = {
        ...prev,
        [commentId]: [...(prev[commentId] ?? []), newReply],
      };
      persistState('garden_extra_replies', next);
      return next;
    });
  };

  const chronologicalArticles = useMemo(
    () => [...ARTICLES].sort((a, b) => b.isoDate.localeCompare(a.isoDate)),
    []
  );

  const activeArticle =
    view.kind === 'article'
      ? chronologicalArticles.find((a) => a.slug === view.slug) ?? chronologicalArticles[0]
      : null;

  const activeArticleIndex = activeArticle
    ? chronologicalArticles.findIndex((a) => a.id === activeArticle.id)
    : -1;

  const prevArticle =
    activeArticleIndex >= 0 && activeArticleIndex + 1 < chronologicalArticles.length
      ? chronologicalArticles[activeArticleIndex + 1]
      : null;

  const nextArticle =
    activeArticleIndex > 0 ? chronologicalArticles[activeArticleIndex - 1] : null;

  const mergedComments = useMemo(() => {
    if (!activeArticle) return [];
    const base = [...(extraComments[activeArticle.id] ?? []), ...activeArticle.initialComments];
    return base.map((comment) => ({
      ...comment,
      replies: [...(comment.replies ?? []), ...(extraReplies[comment.id] ?? [])],
    }));
  }, [activeArticle, extraComments, extraReplies]);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f6] text-[#1a1c1a] dark:bg-slate-900 dark:text-slate-300 transition-colors">
      <Header
        view={view}
        isDark={isDark}
        savedCount={bookmarkedIds.length}
        onNavigateFeed={(cat) => navigateToFeed(cat)}
        onNavigateAbout={() => navigateToAbout('all')}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <main className="w-full pt-[6.5rem] md:pt-16 flex-1 bg-[#faf9f6] dark:bg-slate-900 transition-colors">
        {view.kind === 'feed' && (
          <FeedView
            articles={ARTICLES}
            categoryFilter={view.categoryFilter}
            tagFilter={view.tagFilter}
            bookmarkedIds={bookmarkedIds}
            onCategoryChange={(cat) => navigateToFeed(cat, view.tagFilter)}
            onTagSelect={(tag) =>
              setView((prev) =>
                prev.kind === 'feed' ? { ...prev, tagFilter: tag } : { kind: 'feed', categoryFilter: 'all', tagFilter: tag }
              )
            }
            onOpenArticle={navigateToArticle}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {view.kind === 'article' && activeArticle && (
          <ArticleReaderView
            article={activeArticle}
            prevArticle={prevArticle}
            nextArticle={nextArticle}
            isBookmarked={bookmarkedIds.includes(activeArticle.id)}
            isLiked={likedArticleIds.includes(activeArticle.id)}
            likeCount={
              activeArticle.initialLikes + (likedArticleIds.includes(activeArticle.id) ? 1 : 0)
            }
            comments={mergedComments}
            likedCommentIds={likedCommentIds}
            onBack={() => navigateToFeed('all')}
            onOpenArticle={navigateToArticle}
            onSelectTag={(tag) => navigateToFeed('all', tag)}
            onToggleBookmark={() => toggleBookmark(activeArticle.id)}
            onToggleLike={() => toggleArticleLike(activeArticle.id)}
            onAddComment={(author, role, body) =>
              handleAddComment(activeArticle.id, author, role, body)
            }
            onAddReply={handleAddReply}
            onToggleCommentLike={toggleCommentLike}
          />
        )}

        {view.kind === 'about' && (
          <AboutArchiveView
            articles={ARTICLES}
            selectedTopic={view.topicFilter ?? 'all'}
            onSelectTopic={(topic) => setView({ kind: 'about', topicFilter: topic })}
            onOpenArticle={navigateToArticle}
            onOpenContact={() => setContactOpen(true)}
          />
        )}
      </main>

      <Footer onOpenRss={() => setRssOpen(true)} onOpenContact={() => setContactOpen(true)} />

      <SearchModal
        isOpen={searchOpen}
        articles={chronologicalArticles}
        onClose={() => setSearchOpen(false)}
        onSelectArticle={navigateToArticle}
      />

      <ProfileModal
        isOpen={profileOpen}
        articles={chronologicalArticles}
        bookmarkedIds={bookmarkedIds}
        likedArticleIds={likedArticleIds}
        isDark={isDark}
        onClose={() => setProfileOpen(false)}
        onOpenArticle={navigateToArticle}
        onRemoveBookmark={toggleBookmark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <RssModal
        isOpen={rssOpen}
        articles={chronologicalArticles}
        onClose={() => setRssOpen(false)}
      />

      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
