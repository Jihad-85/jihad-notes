import React, { useState } from 'react';
import { Article } from '../types';

interface RssModalProps {
  isOpen: boolean;
  articles: Article[];
  onClose: () => void;
}

export const RssModal: React.FC<RssModalProps> = ({ isOpen, articles, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const feedUrl = `${window.location.origin}/rss.xml`;
  const rssPreview = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Jihadul Islam — Thoughts &amp; Engineering Lessons</title>
    <description>Engineering notes, embedded systems, PCB design, UAV development, and software lessons</description>
${articles
  .slice(0, 3)
  .map(
    (a) => `    <item>
      <title>${a.title}</title>
      <pubDate>${a.isoDate}</pubDate>
      <category>${a.category}</category>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="RSS Feed"
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#faf9f6] dark:bg-slate-900 border border-[#c8c5cb] dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e9e8e5] dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#0051d5] dark:text-sky-400">
              rss_feed
            </span>
            <h2 className="text-base font-semibold text-[#1a1c1a] dark:text-slate-50">
              Syndication Feed (RSS 2.0)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close RSS modal"
            className="p-1.5 rounded-lg text-[#47464b] dark:text-slate-400 hover:bg-[#efeeeb] dark:hover:bg-slate-800"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={feedUrl}
              aria-label="RSS feed URL"
              className="flex-1 px-3 py-2 font-mono text-xs rounded-lg bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 text-[#1a1c1a] dark:text-slate-200"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 font-mono text-xs font-medium dark:font-semibold whitespace-nowrap"
            >
              {copied ? 'Copied!' : 'Copy URL'}
            </button>
          </div>

          <pre className="p-3.5 rounded-xl bg-[#1E1E2E] text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed border border-[#2A2B3D]">
            <code>{rssPreview}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setName('');
      setEmail('');
      setMessage('');
      onClose();
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Start a conversation"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#faf9f6] dark:bg-slate-900 border border-[#c8c5cb] dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e9e8e5] dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <div>
            <h2 className="text-base font-semibold text-[#1a1c1a] dark:text-slate-50">
              Start a conversation
            </h2>
            <p className="font-mono text-xs text-[#47464b] dark:text-slate-400">
              Dhaka, Bangladesh · Embedded, UAV &amp; software notes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="p-1.5 rounded-lg text-[#47464b] dark:text-slate-400 hover:bg-[#efeeeb] dark:hover:bg-slate-800"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {sent ? (
          <div className="p-8 text-center space-y-2">
            <span className="material-symbols-outlined text-[32px] text-[#0051d5] dark:text-sky-400">
              check_circle
            </span>
            <p className="text-base font-semibold text-[#1a1c1a] dark:text-slate-100">
              Note dispatched to Jihadul Islam
            </p>
            <p className="text-sm text-[#47464b] dark:text-slate-400">
              Expect a thoughtful reply within 48 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            <div>
              <label className="block font-mono text-xs text-[#47464b] dark:text-slate-400 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[#47464b] dark:text-slate-400 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.dev"
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[#47464b] dark:text-slate-400 mb-1">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Topic, architecture question, or advisory inquiry..."
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-800 border border-[#c8c5cb] dark:border-slate-700 text-[#1a1c1a] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0051d5]/40 dark:focus:ring-sky-400"
              />
            </div>
            <div className="pt-1 flex items-center justify-between gap-3">
              <a
                href="mailto:jihadfaridpur85@gmail.com"
                className="font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#0051d5] dark:hover:text-sky-400"
              >
                Or email directly →
              </a>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-sm font-medium dark:font-semibold hover:opacity-90 transition-opacity"
              >
                Send note
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
