import { Article, TopicSlug } from '../types';
import { parseMarkdownArticle, toTopicSlug } from './markdown';

export const AUTHOR_LOGO_URL = '/profile.jpg';

export const AUTHOR_PORTRAIT_URL = '/profile.jpg';

export interface TopicDefinition {
  slug: Exclude<TopicSlug, 'all'>;
  label: string;
  archiveCount: number;
}

const postModules = import.meta.glob<string>('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const ARTICLES: Article[] = Object.entries(postModules)
  .map(([filePath, rawContent], index) => parseMarkdownArticle(filePath, rawContent, index))
  .sort((a, b) => b.isoDate.localeCompare(a.isoDate));

const topicMap = new Map<string, TopicDefinition>();

for (const article of ARTICLES) {
  for (const tag of article.tags) {
    const slug = toTopicSlug(tag);
    if (!slug) continue;
    const existing = topicMap.get(slug);
    if (existing) {
      existing.archiveCount += 1;
    } else {
      topicMap.set(slug, {
        slug,
        label: tag.replace(/^#/, ''),
        archiveCount: 1,
      });
    }
  }
}

export const TOPICS: TopicDefinition[] = Array.from(topicMap.values()).sort(
  (a, b) => b.archiveCount - a.archiveCount || a.label.localeCompare(b.label)
);
