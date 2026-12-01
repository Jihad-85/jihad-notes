export type ArticleCategory = 'lessons' | 'thoughts';

export type TopicSlug = 'all' | (string & {});

export interface CodeLineToken {
  text: string;
  color?: string;
}

export type ArticleBlock =
  | {
      type: 'paragraph';
      segments: Array<{ text: string; code?: boolean; italic?: boolean; strong?: boolean }>;
    }
  | {
      type: 'heading';
      text: string;
    }
  | {
      type: 'blockquote';
      quote: string;
      attribution: string;
    }
  | {
      type: 'code';
      language: string;
      filename: string;
      rawCode: string;
    }
  | {
      type: 'list';
      items: Array<{ title: string; detail: string }>;
    };

export interface CommentReply {
  id: string;
  author: string;
  initials: string;
  role: string;
  timeAgo: string;
  body: string;
  likes: number;
}

export interface ArticleComment {
  id: string;
  author: string;
  initials: string;
  role: string;
  timeAgo: string;
  datetime: string;
  body: string;
  likes: number;
  replies?: CommentReply[];
}

export interface Article {
  id: string;
  slug: string;
  category: ArticleCategory;
  lessonNumber?: string;
  title: string;
  subtitle: string;
  excerpt: string;
  date: string;
  isoDate: string;
  year: number;
  shortDate: string;
  readTimeMinutes: number;
  version: string;
  evergreen: boolean;
  curatedRank: number;
  tags: string[];
  topicSlugs: Exclude<TopicSlug, 'all'>[];
  initialLikes: number;
  blocks: ArticleBlock[];
  content?: string;
  initialComments: ArticleComment[];
}

export type ViewState =
  | { kind: 'feed'; categoryFilter: 'all' | ArticleCategory; tagFilter?: string | null }
  | { kind: 'article'; slug: string }
  | { kind: 'about'; topicFilter?: TopicSlug };

export type SortMode = 'latest' | 'curated';
