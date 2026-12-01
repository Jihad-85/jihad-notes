import React, { useMemo, useState } from 'react';
import { AUTHOR_PORTRAIT_URL, TOPICS } from '../data/articles';
import { Article, TopicSlug } from '../types';

interface AboutArchiveViewProps {
  articles: Article[];
  selectedTopic: TopicSlug;
  onSelectTopic: (topic: TopicSlug) => void;
  onOpenArticle: (slug: string) => void;
  onOpenContact: () => void;
}

export const AboutArchiveView: React.FC<AboutArchiveViewProps> = ({
  articles,
  selectedTopic,
  onSelectTopic,
  onOpenArticle,
  onOpenContact,
}) => {
  const [portraitError, setPortraitError] = useState(false);

  const groupedByYear = useMemo(() => {
    const filtered =
      selectedTopic === 'all'
        ? articles
        : articles.filter((a) => a.topicSlugs.includes(selectedTopic));

    const sorted = [...filtered].sort((a, b) => b.isoDate.localeCompare(a.isoDate));
    const map = new Map<number, Article[]>();

    for (const art of sorted) {
      const group = map.get(art.year) ?? [];
      group.push(art);
      map.set(art.year, group);
    }

    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [articles, selectedTopic]);

  const activeTopicLabel =
    selectedTopic === 'all'
      ? null
      : TOPICS.find((t) => t.slug === selectedTopic)?.label ?? null;

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-10">
      {/* Top Eyebrow Metadata */}
      <div className="flex items-center gap-2 mb-4">
        <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 uppercase tracking-widest">
          About the Author &amp; Garden
        </span>
      </div>

      {/* Section: Two-Column Author Profile & Narrative */}
      <section className="grid grid-cols-1 sm:grid-cols-12 gap-6 md:gap-10 items-start">
        {/* Left Column: Portrait & Live Availability Card */}
        <div className="sm:col-span-5 lg:col-span-4 flex flex-col gap-4">
          <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#e9e8e5] dark:bg-slate-800 border border-[#e9e8e5] dark:border-slate-700/80 shadow-sm relative group">
            {!portraitError ? (
              <img
                src={AUTHOR_PORTRAIT_URL}
                alt="Jihadul Islam"
                onError={() => setPortraitError(true)}
                className="w-full h-full object-cover object-top grayscale contrast-105 group-hover:grayscale-0 group-hover:scale-[1.02] transition-all duration-500 ease-out"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#efeeeb] to-[#dbdad7] dark:from-slate-800 dark:to-slate-900 p-6 text-center">
                <span className="font-mono text-3xl font-bold text-[#1a1c1a] dark:text-slate-100">
                  JI
                </span>
                <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 mt-2">
                  Jihadul Islam · Dhaka
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-60 pointer-events-none" />
          </div>

          {/* Quick Status & Location Card */}
          <div className="p-4 bg-white dark:bg-slate-800/80 border border-[#e9e8e5] dark:border-slate-700 rounded-xl shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-600 dark:text-emerald-400">
                check_circle
              </span>
              <span className="font-mono text-xs text-[#1a1c1a] dark:text-slate-100 font-medium">
                Open to engineering projects &amp; collaboration
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs text-[#47464b] dark:text-slate-400">
              <span className="material-symbols-outlined text-[15px]">location_on</span>
              <span>Dhaka, Bangladesh · UTC+6</span>
            </div>
            <div className="pt-1 flex items-center justify-between flex-wrap gap-x-2 gap-y-1 text-[#47464b] dark:text-slate-400">
              <a
                aria-label="GitHub Profile"
                className="flex items-center gap-1 font-mono text-xs hover:text-[#0051d5] dark:hover:text-sky-400 transition-colors"
                href="https://github.com/Jihad-85"
                rel="noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-[15px]">code</span>
                <span>github</span>
              </a>
              <span className="text-[#e3e2e0] dark:text-slate-600">/</span>
              <a
                aria-label="LinkedIn Profile"
                className="flex items-center gap-1 font-mono text-xs hover:text-[#0051d5] dark:hover:text-sky-400 transition-colors"
                href="https://www.linkedin.com/in/jihadul-islam"
                rel="noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-[15px]">work</span>
                <span>linkedin</span>
              </a>
              <span className="text-[#e3e2e0] dark:text-slate-600">/</span>
              <a
                aria-label="Email Jihadul Islam"
                className="flex items-center gap-1 font-mono text-xs hover:text-[#0051d5] dark:hover:text-sky-400 transition-colors"
                href="mailto:jihadfaridpur85@gmail.com"
              >
                <span className="material-symbols-outlined text-[15px]">mail</span>
                <span>email</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Personal Narrative & Philosophy */}
        <div className="sm:col-span-7 lg:col-span-8 flex flex-col">
          <h1 className="text-3xl sm:text-[2.25rem] font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.025em] mb-4 leading-tight text-balance">
            Hi, I’m Jihadul Islam — CSE student building embedded systems, UAVs, and software.
          </h1>

          <div className="space-y-4 text-[#47464b] dark:text-slate-300">
            <div className="flex flex-col gap-1">
              <h3 className="font-mono text-xs text-[#1a1c1a] dark:text-slate-100 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#0051d5] dark:text-sky-400">
                  school
                </span>
                My background
              </h3>
              <p className="text-sm leading-relaxed text-[#47464b] dark:text-slate-300">
                I study Computer Science &amp; Engineering at Daffodil International University
                (DIU) in Dhaka. My grounding comes from C, C++, Python, Java, Data Structures &amp;
                Algorithms, and competitive programming—habits that carry directly into how I
                structure code and isolate edge cases.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-mono text-xs text-[#1a1c1a] dark:text-slate-100 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#0051d5] dark:text-sky-400">
                  layers
                </span>
                What I focus on
              </h3>
              <p className="text-sm leading-relaxed text-[#47464b] dark:text-slate-300">
                I work on embedded firmware and IoT systems using{' '}
                <code className="font-mono text-xs bg-[#efeeeb] dark:bg-slate-800 px-1 py-0.5 rounded text-[#1a1c1a] dark:text-slate-100">
                  ESP32
                </code>{' '}
                and{' '}
                <code className="font-mono text-xs bg-[#efeeeb] dark:bg-slate-800 px-1 py-0.5 rounded text-[#1a1c1a] dark:text-slate-100">
                  Arduino
                </code>
                , sensor integration, and custom multi-layer PCB design, alongside autonomous UAV
                flight control architectures, telemetry apps, and applied AI in software
                engineering.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-mono text-xs text-[#1a1c1a] dark:text-slate-100 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#0051d5] dark:text-sky-400">
                  edit_note
                </span>
                Why I write
              </h3>
              <p className="text-sm leading-relaxed text-[#47464b] dark:text-slate-300">
                Debugging hardware, firmware, and algorithms regularly surfaces subtle failure modes
                that are easy to forget once a fix lands. I keep these notes as clear, practical
                references from real testing so others can follow the process and avoid common
                pitfalls.
              </p>
            </div>
          </div>

          {/* Principles */}
          <div className="mt-6 pt-2 flex flex-wrap items-center gap-2 font-mono text-xs text-[#47464b] dark:text-slate-300">
            <span>Embedded &amp; PCB</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>UAV &amp; Telemetry</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>Algorithms &amp; Craft</span>
          </div>
        </div>
      </section>

      {/* Visual Structural Break */}
      <div className="w-full my-10 h-[1px] bg-[#e9e8e5] dark:bg-slate-800" />

      {/* Section: Browse by Topic & Chronological Archive */}
      <section className="flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-3xl font-semibold text-[#1a1c1a] dark:text-slate-50 tracking-[-0.025em]">
              Browse by Topic &amp; Archive
            </h2>
            <p className="text-sm text-[#47464b] dark:text-slate-400 mt-1">
              Curated index of all {articles.length} {articles.length === 1 ? 'note' : 'notes'}{' '}
              across embedded systems, hardware, and software craft.
            </p>
          </div>
          {activeTopicLabel && (
            <button
              type="button"
              onClick={() => onSelectTopic('all')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#efeeeb] dark:bg-slate-800 text-xs font-mono text-[#1a1c1a] dark:text-slate-200 hover:bg-[#e3e2e0] dark:hover:bg-slate-700 transition-colors"
            >
              <span>Topic: {activeTopicLabel}</span>
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          )}
        </div>

        {/* Topic Cloud / Index Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 mb-10">
          {TOPICS.map((topic) => {
            const isSelected = selectedTopic === topic.slug;
            return (
              <button
                key={topic.slug}
                type="button"
                onClick={() => onSelectTopic(isSelected ? 'all' : topic.slug)}
                className={`text-left p-4 transition-all rounded-lg flex items-center justify-between group shadow-sm ${
                  isSelected
                    ? 'bg-[#e9e8e5] dark:bg-slate-700 ring-1 ring-[#0051d5] dark:ring-sky-400'
                    : 'bg-white dark:bg-slate-800/80 dark:border dark:border-slate-700 hover:bg-[#e9e8e5] dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`text-sm font-medium transition-colors ${
                    isSelected
                      ? 'text-[#0051d5] dark:text-sky-400'
                      : 'text-[#1a1c1a] dark:text-slate-100 group-hover:text-[#0051d5] dark:group-hover:text-sky-400'
                  }`}
                >
                  {topic.label}
                </span>
                <span className="font-mono text-xs text-[#47464b] dark:text-slate-300 bg-[#efeeeb] dark:bg-slate-900 group-hover:bg-white dark:group-hover:bg-slate-700 px-2 py-0.5 rounded font-medium tabular-nums">
                  {topic.archiveCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Chronological Grouped Archive List */}
        <div className="flex flex-col gap-10">
          {groupedByYear.map(([year, items]) => (
            <div key={year} className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              {/* Year Marker (Sticky on Desktop) */}
              <div className="sm:w-20 shrink-0 sm:sticky sm:top-20">
                <span className="text-2xl font-bold text-[#1a1c1a] dark:text-slate-50 tracking-tight tabular-nums">
                  {year}
                </span>
                <span className="block font-mono text-xs text-[#47464b] dark:text-slate-400 tabular-nums">
                  {items.length} {items.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {/* Entries Container */}
              <div className="flex-1 min-w-0 w-full flex flex-col gap-1.5">
                {items.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onOpenArticle(entry.slug)}
                    className="w-full text-left p-4 rounded-lg bg-white dark:bg-slate-800/80 dark:border dark:border-slate-700/80 hover:bg-[#e9e8e5] dark:hover:bg-slate-800 transition-colors flex flex-col md:flex-row md:items-baseline justify-between gap-1.5 group shadow-sm"
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-xs text-[#47464b] dark:text-slate-400 shrink-0 w-14 tabular-nums">
                        {entry.shortDate}
                      </span>
                      <span className="text-base text-[#1a1c1a] dark:text-slate-100 group-hover:text-[#0051d5] dark:group-hover:text-sky-400 font-medium transition-colors truncate">
                        {entry.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 self-start md:self-auto font-mono text-xs">
                      <span
                        className={`px-2 py-0.5 rounded bg-[#efeeeb] dark:bg-slate-900 font-semibold uppercase text-[10px] tracking-wider ${
                          entry.category === 'lessons'
                            ? 'text-[#1a1c1a] dark:text-sky-400'
                            : 'text-[#47464b] dark:text-amber-400'
                        }`}
                      >
                        {entry.category === 'lessons' ? 'Lesson' : 'Thought'}
                      </span>
                      <span className="text-[#47464b] dark:text-slate-400 tabular-nums">
                        · {entry.readTimeMinutes} min
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Garden Metadata & Colophon Note */}
        <div className="mt-10 p-6 rounded-xl bg-[#f4f3f1] dark:bg-slate-800/80 dark:border dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#e3e2e0] dark:bg-slate-700 flex items-center justify-center text-[#0051d5] dark:text-sky-400 shrink-0">
              <span className="material-symbols-outlined text-[18px]">terminal</span>
            </div>
            <div>
              <div className="text-base font-semibold text-[#1a1c1a] dark:text-slate-50">
                Colophon &amp; Garden Setup
              </div>
              <div className="font-mono text-xs text-[#47464b] dark:text-slate-400">
                Built with React, Vite &amp; Markdown · Compiled directly from static posts
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="px-4 py-2 rounded-lg bg-black text-white dark:bg-sky-400 dark:text-slate-900 text-sm font-medium dark:font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Start a conversation</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </section>
    </div>
  );
};
