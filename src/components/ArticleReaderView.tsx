import React, { useEffect, useState } from 'react';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AUTHOR_PORTRAIT_URL } from '../data/articles';
import { Article, ArticleComment } from '../types';
import { SyntaxCodeBlock } from './SyntaxCodeBlock';

interface ArticleReaderViewProps {
  article: Article;
  prevArticle: Article | null;
  nextArticle: Article | null;
  isBookmarked: boolean;
  isLiked: boolean;
  likeCount: number;
  comments: ArticleComment[];
  onBack: () => void;
  onOpenArticle: (slug: string) => void;
  onSelectTag: (tag: string) => void;
  onToggleBookmark: () => void;
  onToggleLike: () => void;
  onAddComment: (author: string, role: string, body: string) => void;
  onAddReply: (commentId: string, author: string, role: string, body: string) => void;
  onToggleCommentLike: (commentId: string) => void;
  likedCommentIds: string[];
}

export const ArticleReaderView: React.FC<ArticleReaderViewProps> = ({
  article,
  prevArticle,
  nextArticle,
  isBookmarked,
  isLiked,
  likeCount,
  comments,
  onBack,
  onOpenArticle,
  onSelectTag,
  onToggleBookmark,
  onToggleLike,
  onAddComment,
  onAddReply,
  onToggleCommentLike,
  likedCommentIds,
}) => {
  const [readProgress, setReadProgress] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [signedInHandle, setSignedInHandle] = useState<string | null>(() => {
    try {
      return localStorage.getItem('garden_github_user');
    } catch {
      return null;
    }
  });
  const [composerOpen, setComposerOpen] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [guestName, setGuestName] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setReadProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [article.slug]);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#article=${article.slug}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleGitHubSignIn = () => {
    if (signedInHandle) {
      setComposerOpen((prev) => !prev);
      return;
    }
    const handle = 'j.developer';
    setSignedInHandle(handle);
    setComposerOpen(true);
    try {
      localStorage.setItem('garden_github_user', handle);
    } catch {
      // ignore
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentBody.trim();
    if (!trimmed) return;
    const authorName = signedInHandle
      ? `@${signedInHandle}`
      : guestName.trim() || 'Reader';
    const role = signedInHandle ? 'GitHub Contributor' : 'Guest Reader';
    onAddComment(authorName, role, trimmed);
    setCommentBody('');
    setComposerOpen(false);
  };

  const handleSubmitReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    const authorName = signedInHandle ? `@${signedInHandle}` : 'Reader';
    const role = signedInHandle ? 'GitHub Contributor' : 'Guest Reader';
    onAddReply(commentId, authorName, role, trimmed);
    setReplyText('');
    setReplyingToId(null);
  };

  const isLesson = article.category === 'lessons';

  const formatLanguageLabel = (lang: string): string => {
    const normalized = lang.toLowerCase();
    const map: Record<string, string> = {
      rs: 'Rust',
      rust: 'Rust',
      ts: 'TypeScript',
      tsx: 'TSX',
      js: 'JavaScript',
      jsx: 'JSX',
      go: 'Go',
      sql: 'SQL',
      c: 'C',
      cpp: 'C++',
      py: 'Python',
      python: 'Python',
      sh: 'Shell',
      bash: 'Bash',
      json: 'JSON',
      yaml: 'YAML',
      yml: 'YAML',
      toml: 'TOML',
      md: 'Markdown',
    };
    return map[normalized] ?? (lang ? lang.charAt(0).toUpperCase() + lang.slice(1) : 'Code');
  };

  const extractNodeText = (node: React.ReactNode): string => {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(extractNodeText).join('');
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return extractNodeText(node.props.children);
    }
    return '';
  };

  const markdownComponents: Components = {
    h1: ({ children }) => (
      <h1 className="pt-4 text-3xl sm:text-4xl font-bold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.03em] leading-tight">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="pt-4 text-3xl font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.025em] leading-tight">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="pt-3 text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.015em] leading-snug">
        {children}
      </h3>
    ),
    p: ({ children }) => <p className="leading-[1.8]">{children}</p>,
    em: ({ children }) => <em className="italic">{children}</em>,
    strong: ({ children }) => (
      <strong className="font-semibold text-[#1a1c1a] dark:text-slate-50">{children}</strong>
    ),
    a: ({ href, children }) => {
      const isExternal = Boolean(href && /^https?:\/\//i.test(href));
      return (
        <a
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noreferrer' : undefined}
          className="text-[#0051d5] dark:text-sky-400 underline decoration-[#0051d5]/30 dark:decoration-sky-400/40 underline-offset-4 hover:decoration-[#0051d5] dark:hover:decoration-sky-400 transition-colors"
        >
          {children}
        </a>
      );
    },
    blockquote: ({ children }) => (
      <figure className="my-8 p-5 border border-[#e9e8e5] dark:border-slate-700 bg-white dark:bg-slate-800/70 rounded-xl shadow-sm">
        <blockquote className="italic text-[#1a1c1a] dark:text-slate-100 text-lg leading-relaxed [&>p]:leading-relaxed [&>p+p]:mt-2 [&>p+p:last-child]:not-italic [&>p+p:last-child]:font-mono [&>p+p:last-child]:text-xs [&>p+p:last-child]:text-[#47464b] [&>p+p:last-child]:dark:text-slate-400">
          {children}
        </blockquote>
      </figure>
    ),
    code: ({ className, children }) => (
      <code
        className={`font-mono text-sm px-1.5 py-0.5 rounded bg-[#efeeeb] dark:bg-slate-800 text-[#1a1c1a] dark:text-sky-300 ${className ?? ''}`}
      >
        {children}
      </code>
    ),
    pre: ({ children }) => {
      const childArray = React.Children.toArray(children);
      const firstChild = childArray[0];
      if (React.isValidElement<{ className?: string; children?: React.ReactNode }>(firstChild)) {
        const className = firstChild.props.className ?? '';
        const match = /language-([^:\s]+)(?::([^\s]+))?/.exec(className);
        const language = formatLanguageLabel(match?.[1] ?? '');
        const filename = match?.[2];
        const rawCode = extractNodeText(firstChild.props.children).replace(/\n$/, '');
        return <SyntaxCodeBlock language={language} filename={filename} rawCode={rawCode} />;
      }
      return (
        <pre className="my-6 p-4 rounded-xl bg-[#1E1E2E] text-slate-200 font-mono text-sm overflow-x-auto border border-[#2A2B3D]">
          {children}
        </pre>
      );
    },
    ul: ({ children }) => (
      <ul className="space-y-2.5 my-5 list-disc pl-6 text-[#1a1c1a] dark:text-slate-200 marker:text-[#47464b] dark:marker:text-slate-400">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-2.5 my-5 list-decimal pl-6 text-[#1a1c1a] dark:text-slate-200 marker:font-mono marker:text-sm marker:text-[#47464b] dark:marker:text-slate-400">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-[1.75] pl-1">{children}</li>,
    hr: () => <hr className="my-8 border-[#e9e8e5] dark:border-slate-800" />,
    table: ({ children }) => (
      <div className="my-6 overflow-x-auto rounded-xl border border-[#e9e8e5] dark:border-slate-700 bg-white dark:bg-slate-800/60 shadow-sm">
        <table className="w-full text-left border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-[#f4f3f1] dark:bg-slate-800 border-b border-[#e9e8e5] dark:border-slate-700 font-mono text-xs uppercase tracking-wider text-[#47464b] dark:text-slate-300">
        {children}
      </thead>
    ),
    th: ({ children }) => <th className="px-4 py-3 font-semibold">{children}</th>,
    td: ({ children }) => (
      <td className="px-4 py-3 border-t border-[#e9e8e5] dark:border-slate-700/70 text-[#1a1c1a] dark:text-slate-200">
        {children}
      </td>
    ),
  };

  return (
    <div className="flex flex-col w-full">
      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 h-0.5 bg-[#0051d5] dark:bg-sky-400 z-40 transition-all duration-75"
        style={{ width: `${readProgress}%` }}
      />

      {/* Primary Reader Container */}
      <article className="w-full max-w-3xl mx-auto px-6 md:px-10 py-10 text-[#1a1c1a] dark:text-slate-100">
        {/* Navigation Back Link */}
        <div className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 transition-colors py-1"
          >
            <span className="material-symbols-outlined text-[16px] group-hover:-translate-x-1 transition-transform">
              arrow_left_alt
            </span>
            <span>Back to all posts</span>
          </button>
        </div>

        {/* Article Metadata Taxonomy Row */}
        <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-xs text-[#47464b] dark:text-slate-400">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-medium tracking-wider uppercase text-[11px] ${
              isLesson
                ? 'bg-[#dbe1ff] text-[#00174b] dark:bg-blue-950/60 dark:text-blue-400 dark:border dark:border-blue-800/50'
                : 'bg-[#e3e1ec] text-[#1a1b23] dark:bg-amber-950/60 dark:text-amber-400 dark:border dark:border-amber-800/50'
            }`}
          >
            {isLesson ? `Lesson${article.lessonNumber ? ` ${article.lessonNumber}` : ''}` : 'Thought'}
          </span>
          <span className="text-[#c8c5cb] dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <time dateTime={article.isoDate}>{article.date}</time>
          <span className="text-[#c8c5cb] dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span>{article.readTimeMinutes} min read</span>
          <span className="text-[#c8c5cb] dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">history</span>
            <span>{article.version}</span>
          </span>
        </div>

        {/* Article Header */}
        <header className="space-y-4 mb-6">
          <h1 className="text-[2.25rem] sm:text-[3rem] font-bold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.03em] leading-[1.12] text-balance">
            {article.title}
          </h1>
          <p className="text-lg text-[#47464b] dark:text-slate-300 leading-relaxed">
            {article.subtitle}
          </p>
        </header>

        {/* Author & Utility Ribbon */}
        <div className="flex items-center justify-between py-4 my-6 border-y border-[#e9e8e5] dark:border-slate-800">
          <div className="flex items-center gap-3">
            {!avatarError ? (
              <img
                src={AUTHOR_PORTRAIT_URL}
                alt="Jihadul Islam"
                onError={() => setAvatarError(true)}
                className="w-10 h-10 rounded-full object-cover object-top grayscale contrast-105 ring-2 ring-[#f4f3f1] dark:ring-slate-800 shadow-sm"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#1b1b1e] dark:bg-sky-400 text-white dark:text-slate-900 flex items-center justify-center font-mono text-xs font-bold ring-2 ring-[#f4f3f1] dark:ring-slate-800 shadow-sm">
                JI
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-base font-semibold text-[#1a1c1a] dark:text-slate-50 leading-tight">
                Jihadul Islam
              </span>
              <span className="font-mono text-xs text-[#47464b] dark:text-slate-400">
                CSE Undergrad · Embedded &amp; Software
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Save note'}
              title={isBookmarked ? 'Saved in bookmarks' : 'Save note'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                isBookmarked
                  ? 'bg-[#dbe1ff] text-[#00174b] dark:bg-sky-950/70 dark:text-sky-400'
                  : 'text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 hover:bg-[#f4f3f1] dark:hover:bg-slate-800'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  isBookmarked ? 'material-symbols-filled' : ''
                }`}
              >
                bookmark
              </span>
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Share article link"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 hover:bg-[#f4f3f1] dark:hover:bg-slate-800 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                {linkCopied ? 'check' : 'ios_share'}
              </span>
              <span className="hidden sm:inline">{linkCopied ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Editorial Reading Stream */}
        <div className="space-y-6 text-lg text-[#1a1c1a] dark:text-slate-200 leading-relaxed">
          {article.content ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {article.content}
            </ReactMarkdown>
          ) : (
            article.blocks.map((block, idx) => {
            if (block.type === 'paragraph') {
              return (
                <p key={idx} className="leading-[1.8]">
                  {block.segments.map((seg, sIdx) => {
                    if (seg.code) {
                      return (
                        <code
                          key={sIdx}
                          className="font-mono text-sm px-1.5 py-0.5 rounded bg-[#efeeeb] dark:bg-slate-800 text-[#1a1c1a] dark:text-sky-300"
                        >
                          {seg.text}
                        </code>
                      );
                    }
                    if (seg.italic && seg.strong) {
                      return (
                        <em
                          key={sIdx}
                          className="italic font-medium text-[#1a1c1a] dark:text-slate-50"
                        >
                          {seg.text}
                        </em>
                      );
                    }
                    if (seg.italic) {
                      return (
                        <em key={sIdx} className="italic">
                          {seg.text}
                        </em>
                      );
                    }
                    return <React.Fragment key={sIdx}>{seg.text}</React.Fragment>;
                  })}
                </p>
              );
            }

            if (block.type === 'heading') {
              return (
                <h2
                  key={idx}
                  className="pt-4 text-3xl font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.025em] leading-tight"
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === 'blockquote') {
              return (
                <figure
                  key={idx}
                  className="my-8 p-5 border border-[#e9e8e5] dark:border-slate-700 bg-white dark:bg-slate-800/70 rounded-xl shadow-sm"
                >
                  <blockquote className="italic text-[#1a1c1a] dark:text-slate-100 text-lg leading-relaxed">
                    {block.quote}
                  </blockquote>
                  <figcaption className="mt-2 font-mono text-xs text-[#47464b] dark:text-slate-400">
                    — {block.attribution}
                  </figcaption>
                </figure>
              );
            }

            if (block.type === 'code') {
              return (
                <SyntaxCodeBlock
                  key={idx}
                  language={block.language}
                  filename={block.filename}
                  rawCode={block.rawCode}
                />
              );
            }

            if (block.type === 'list') {
              return (
                <ul key={idx} className="space-y-4 my-6">
                  {block.items.map((item, lIdx) => (
                    <li
                      key={lIdx}
                      className="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-[#e9e8e5] dark:border-slate-700"
                    >
                      <div className="font-semibold text-base text-[#1a1c1a] dark:text-slate-50 mb-1">
                        {item.title}
                      </div>
                      <p className="text-base text-[#47464b] dark:text-slate-300 leading-relaxed">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              );
            }

            return null;
          })
          )}
        </div>

        {/* Article Interactive Footer */}
        <div className="mt-10 pt-6 border-t border-[#e9e8e5] dark:border-slate-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Topic Tags */}
            <div className="flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag(tag)}
                  className="px-2.5 py-1 rounded bg-[#f4f3f1] dark:bg-slate-800 dark:border dark:border-slate-700 text-[#47464b] dark:text-slate-300 font-mono text-xs hover:bg-[#efeeeb] dark:hover:bg-slate-700 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Reactions Row */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleLike}
                aria-pressed={isLiked}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-800 transition-all active:scale-95 group ${
                  isLiked
                    ? 'border-[#ba1a1a] dark:border-red-400 text-[#ba1a1a] dark:text-red-400'
                    : 'border-[#c8c5cb] dark:border-slate-700 hover:border-black dark:hover:border-sky-400 text-[#1a1c1a] dark:text-slate-100'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] text-[#ba1a1a] dark:text-red-400 group-hover:scale-110 transition-transform ${
                    isLiked ? 'material-symbols-filled' : ''
                  }`}
                >
                  favorite
                </span>
                <span className="font-mono text-xs font-medium tabular-nums">{likeCount}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-black dark:hover:border-sky-400 text-[#1a1c1a] dark:text-slate-100 transition-all active:scale-95"
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    linkCopied ? 'text-[#0051d5] dark:text-sky-400' : ''
                  }`}
                >
                  {linkCopied ? 'check' : 'link'}
                </span>
                <span className="font-mono text-xs">
                  {linkCopied ? 'Link Copied!' : 'Copy Link'}
                </span>
              </button>
            </div>
          </div>

          {/* Prev / Next Navigation Cards */}
          <nav
            aria-label="Article navigation"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10"
          >
            {prevArticle ? (
              <button
                type="button"
                onClick={() => onOpenArticle(prevArticle.slug)}
                className="group text-left flex flex-col p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-[#c8c5cb] dark:border-slate-700 hover:border-black dark:hover:border-sky-400 transition-colors"
              >
                <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 group-hover:text-black dark:group-hover:text-sky-400 transition-colors flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">arrow_left_alt</span>
                  <span>
                    PREVIOUS {prevArticle.category === 'lessons' ? 'LESSON' : 'THOUGHT'}
                  </span>
                </span>
                <span className="mt-1.5 text-base font-semibold text-[#1a1c1a] dark:text-slate-100 leading-snug group-hover:text-[#0051d5] dark:group-hover:text-sky-400 transition-colors">
                  {prevArticle.title}
                </span>
              </button>
            ) : (
              <div className="hidden md:block" />
            )}

            {nextArticle ? (
              <button
                type="button"
                onClick={() => onOpenArticle(nextArticle.slug)}
                className="group flex flex-col p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-[#c8c5cb] dark:border-slate-700 hover:border-black dark:hover:border-sky-400 transition-colors text-left md:text-right"
              >
                <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 group-hover:text-black dark:group-hover:text-sky-400 transition-colors flex items-center gap-1 justify-start md:justify-end">
                  <span>NEXT {nextArticle.category === 'lessons' ? 'LESSON' : 'THOUGHT'}</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_right_alt</span>
                </span>
                <span className="mt-1.5 text-base font-semibold text-[#1a1c1a] dark:text-slate-100 leading-snug group-hover:text-[#0051d5] dark:group-hover:text-sky-400 transition-colors">
                  {nextArticle.title}
                </span>
              </button>
            ) : null}
          </nav>
        </div>

        {/* Discussion / Comments Block */}
        <section
          aria-labelledby="discussions-heading"
          className="mt-10 pt-10 border-t border-[#e9e8e5] dark:border-slate-800"
        >
          <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
            <div className="flex items-center gap-2">
              <h3
                id="discussions-heading"
                className="text-xl font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-tight"
              >
                Discussion
              </h3>
              <span className="px-2 py-0.5 rounded-full font-mono text-xs bg-[#efeeeb] dark:bg-slate-800 text-[#47464b] dark:text-slate-300 font-semibold tabular-nums">
                {comments.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-[#1a1c1a] dark:text-slate-100 hover:border-black dark:hover:border-sky-400 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">edit_note</span>
                <span>Add note</span>
              </button>
              <button
                type="button"
                onClick={handleGitHubSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-[#1a1c1a] dark:text-slate-100 hover:border-black dark:hover:border-sky-400 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {signedInHandle ? 'verified_user' : 'lock_open'}
                </span>
                <span>
                  {signedInHandle ? `@${signedInHandle}` : 'Sign in with GitHub'}
                </span>
              </button>
            </div>
          </div>

          {/* Comment Composer */}
          {composerOpen && (
            <form
              onSubmit={handleSubmitComment}
              className="mb-6 p-4 rounded-xl bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 space-y-3"
            >
              {!signedInHandle && (
                <div>
                  <label className="block font-mono text-xs text-[#47464b] dark:text-slate-400 mb-1">
                    Name or handle
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Jordan Kim"
                    className="w-full sm:w-64 px-3 py-1.5 text-sm rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-[#faf9f6] dark:bg-slate-900 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
                  />
                </div>
              )}
              <div>
                <label className="block font-mono text-xs text-[#47464b] dark:text-slate-400 mb-1">
                  Contribution {signedInHandle ? `as @${signedInHandle}` : ''}
                </label>
                <textarea
                  rows={3}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Share benchmarks, counterexamples, or follow-up questions..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-[#faf9f6] dark:bg-slate-900 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-xs font-medium dark:font-semibold hover:opacity-90 transition-opacity"
                >
                  Post comment
                </button>
              </div>
            </form>
          )}

          {/* Comment Stream */}
          {comments.length === 0 ? (
            <div className="p-6 rounded-xl bg-white dark:bg-slate-800/50 border border-[#e9e8e5] dark:border-slate-800 text-center">
              <p className="text-sm text-[#47464b] dark:text-slate-400">
                No field notes on this post yet. Start the technical discussion above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => {
                const isCommentLiked = likedCommentIds.includes(comment.id);
                return (
                  <article
                    key={comment.id}
                    className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-[#c8c5cb] dark:border-slate-700"
                  >
                    <header className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#dbe1ff] dark:bg-slate-700 text-[#00174b] dark:text-sky-300 flex items-center justify-center font-mono text-[11px] font-bold">
                          {comment.initials}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-[#1a1c1a] dark:text-slate-100 leading-tight">
                            {comment.author}
                          </span>
                          <span className="font-mono text-xs text-[#47464b] dark:text-slate-400">
                            {comment.role}
                          </span>
                        </div>
                      </div>
                      <time
                        className="font-mono text-xs text-[#47464b] dark:text-slate-400"
                        dateTime={comment.datetime}
                      >
                        {comment.timeAgo}
                      </time>
                    </header>

                    <p className="text-base text-[#47464b] dark:text-slate-300 leading-relaxed">
                      {comment.body}
                    </p>

                    <footer className="mt-3 flex items-center gap-2.5 pt-2 border-t border-[#efeeeb] dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={() => onToggleCommentLike(comment.id)}
                        className={`inline-flex items-center gap-1 font-mono text-xs transition-colors ${
                          isCommentLiked
                            ? 'text-[#ba1a1a] dark:text-red-400'
                            : 'text-[#47464b] dark:text-slate-400 hover:text-[#ba1a1a] dark:hover:text-red-400'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[15px] ${
                            isCommentLiked ? 'material-symbols-filled' : ''
                          }`}
                        >
                          favorite
                        </span>
                        <span className="tabular-nums">
                          {comment.likes + (isCommentLiked ? 1 : 0)}
                        </span>
                      </button>
                      <span className="text-[#c8c5cb] dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReplyingToId(replyingToId === comment.id ? null : comment.id)
                        }
                        className="font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-slate-100 transition-colors"
                      >
                        Reply
                      </button>
                    </footer>

                    {/* Nested Replies */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="mt-3 pl-4 space-y-2.5 border-t border-[#efeeeb] dark:border-slate-700/60 pt-3">
                        {comment.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="p-3 rounded-lg bg-[#faf9f6] dark:bg-slate-900/70 border border-[#e9e8e5] dark:border-slate-700/60"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-semibold text-[#1a1c1a] dark:text-slate-100">
                                {reply.author}{' '}
                                <span className="font-mono font-normal text-[#47464b] dark:text-slate-400">
                                  · {reply.role}
                                </span>
                              </span>
                              <span className="font-mono text-[11px] text-[#47464b] dark:text-slate-400">
                                {reply.timeAgo}
                              </span>
                            </div>
                            <p className="text-sm text-[#47464b] dark:text-slate-300 leading-relaxed">
                              {reply.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Reply Box */}
                    {replyingToId === comment.id && (
                      <form
                        onSubmit={(e) => handleSubmitReply(e, comment.id)}
                        className="mt-3 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to ${comment.author}...`}
                          className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-[#c8c5cb] dark:border-slate-700 bg-[#faf9f6] dark:bg-slate-900 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-xs font-medium dark:font-semibold"
                        >
                          Reply
                        </button>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </article>
    </div>
  );
};
