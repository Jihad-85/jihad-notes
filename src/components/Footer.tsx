import React from 'react';

interface FooterProps {
  onOpenRss: () => void;
  onOpenContact: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenRss, onOpenContact }) => {
  return (
    <footer className="w-full bg-[#faf9f6] dark:bg-slate-900 border-t border-[#e9e8e5] dark:border-slate-800 py-10 transition-colors">
      <div className="max-w-5xl mx-auto px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="font-mono text-xs text-[#47464b] dark:text-slate-400">
          © {new Date().getFullYear()} Jihadul Islam. Built with precision and care.
        </div>
        <div className="flex items-center flex-wrap justify-center gap-5 sm:gap-6">
          <button
            type="button"
            onClick={onOpenRss}
            aria-label="RSS Feed"
            className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">rss_feed</span>
            <span>RSS</span>
          </button>
          <a
            aria-label="GitHub Profile"
            className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
            href="https://github.com/Jihad-85"
            rel="noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[16px]">code</span>
            <span>GitHub</span>
          </a>
          <a
            aria-label="LinkedIn Profile"
            className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
            href="https://www.linkedin.com/in/jihadul-islam"
            rel="noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[16px]">work</span>
            <span>LinkedIn</span>
          </a>
          <a
            aria-label="YouTube DIY Electronics Channel"
            className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
            href="https://www.youtube.com/@jihadulislam"
            rel="noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[16px]">smart_display</span>
            <span>YouTube</span>
          </a>
          <button
            type="button"
            onClick={onOpenContact}
            aria-label="Contact Jihadul Islam"
            className="inline-flex items-center gap-1 font-mono text-xs text-[#47464b] dark:text-slate-400 hover:text-[#1a1c1a] dark:hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">mail</span>
            <span>Contact</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
