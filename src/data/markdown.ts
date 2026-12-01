import { Article, ArticleCategory, ArticleComment } from '../types';

type YamlValue = string | number | boolean | null | YamlValue[] | { [key: string]: YamlValue };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toTopicSlug(label: string): string {
  return label
    .replace(/^#/, '')
    .trim()
    .toLowerCase()
    .replace(/\+\+/g, 'pp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripInlineComment(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < line.length) {
        i += 1;
        continue;
      }
      if (ch === quote) {
        if (quote === "'" && line[i + 1] === "'") {
          i += 1;
          continue;
        }
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line.trimEnd();
}

function parseScalar(raw: string): YamlValue {
  const value = raw.trim();
  if (!value || value === 'null' || value === '~') return null;
  if (value === 'true') return true;
  if (value === 'false') return false;

  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    return value
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }

  if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
    return value.slice(1, -1).replace(/''/g, "'");
  }

  if (value.startsWith('[') && value.endsWith(']')) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    const items: YamlValue[] = [];
    let current = '';
    let quote: '"' | "'" | null = null;
    for (let i = 0; i < inner.length; i += 1) {
      const ch = inner[i];
      if (quote) {
        if (ch === '\\' && quote === '"' && i + 1 < inner.length) {
          current += ch + inner[i + 1];
          i += 1;
          continue;
        }
        if (ch === quote) {
          quote = null;
        }
        current += ch;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        current += ch;
      } else if (ch === ',') {
        items.push(parseScalar(current));
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim().length > 0) {
      items.push(parseScalar(current));
    }
    return items;
  }

  if (/^-?\d+(?:\.\d+)?$/.test(value)) {
    return Number(value);
  }

  return value;
}

interface ParsedLine {
  indent: number;
  text: string;
}

function tokenizeYamlLines(yaml: string): ParsedLine[] {
  const result: ParsedLine[] = [];
  for (const rawLine of yaml.split('\n')) {
    const clean = stripInlineComment(rawLine);
    if (!clean.trim()) continue;
    const indent = clean.search(/\S/);
    result.push({ indent, text: clean.trim() });
  }
  return result;
}

function splitKeyValue(text: string): { key: string; rest: string } | null {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ':' && (i + 1 === text.length || /\s/.test(text[i + 1]))) {
      const rawKey = text.slice(0, i).trim();
      const key =
        (rawKey.startsWith('"') && rawKey.endsWith('"')) ||
        (rawKey.startsWith("'") && rawKey.endsWith("'"))
          ? rawKey.slice(1, -1)
          : rawKey;
      return { key, rest: text.slice(i + 1).trim() };
    }
  }
  return null;
}

function parseYamlBlock(
  lines: ParsedLine[],
  startIndex: number,
  baseIndent: number
): { value: YamlValue; nextIndex: number } {
  if (startIndex >= lines.length || lines[startIndex].indent < baseIndent) {
    return { value: null, nextIndex: startIndex };
  }

  if (lines[startIndex].text.startsWith('- ') || lines[startIndex].text === '-') {
    const list: YamlValue[] = [];
    let i = startIndex;

    while (i < lines.length && lines[i].indent === baseIndent) {
      const line = lines[i];
      if (!(line.text.startsWith('- ') || line.text === '-')) break;

      const afterDash = line.text === '-' ? '' : line.text.slice(2).trim();
      if (!afterDash) {
        if (i + 1 < lines.length && lines[i + 1].indent > baseIndent) {
          const nested = parseYamlBlock(lines, i + 1, lines[i + 1].indent);
          list.push(nested.value);
          i = nested.nextIndex;
        } else {
          list.push(null);
          i += 1;
        }
        continue;
      }

      const kv = splitKeyValue(afterDash);
      if (kv) {
        const obj: { [key: string]: YamlValue } = {};
        if (kv.rest) {
          obj[kv.key] = parseScalar(kv.rest);
          i += 1;
        } else if (i + 1 < lines.length && lines[i + 1].indent > baseIndent + 2) {
          const nested = parseYamlBlock(lines, i + 1, lines[i + 1].indent);
          obj[kv.key] = nested.value;
          i = nested.nextIndex;
        } else {
          obj[kv.key] = null;
          i += 1;
        }

        const itemIndent = baseIndent + 2;
        if (i < lines.length && lines[i].indent >= itemIndent && !lines[i].text.startsWith('- ')) {
          const objIndent = lines[i].indent;
          while (i < lines.length && lines[i].indent === objIndent) {
            const subKv = splitKeyValue(lines[i].text);
            if (!subKv) {
              i += 1;
              continue;
            }
            if (subKv.rest) {
              obj[subKv.key] = parseScalar(subKv.rest);
              i += 1;
            } else if (i + 1 < lines.length && lines[i + 1].indent > objIndent) {
              const nested = parseYamlBlock(lines, i + 1, lines[i + 1].indent);
              obj[subKv.key] = nested.value;
              i = nested.nextIndex;
            } else {
              obj[subKv.key] = null;
              i += 1;
            }
          }
        }

        list.push(obj);
      } else {
        list.push(parseScalar(afterDash));
        i += 1;
      }
    }

    return { value: list, nextIndex: i };
  }

  const map: { [key: string]: YamlValue } = {};
  let i = startIndex;

  while (i < lines.length && lines[i].indent === baseIndent) {
    const line = lines[i];
    if (line.text.startsWith('- ') || line.text === '-') break;

    const kv = splitKeyValue(line.text);
    if (!kv) {
      i += 1;
      continue;
    }

    if (kv.rest) {
      map[kv.key] = parseScalar(kv.rest);
      i += 1;
    } else if (i + 1 < lines.length && lines[i + 1].indent > baseIndent) {
      const nested = parseYamlBlock(lines, i + 1, lines[i + 1].indent);
      map[kv.key] = nested.value;
      i = nested.nextIndex;
    } else {
      map[kv.key] = [];
      i += 1;
    }
  }

  return { value: map, nextIndex: i };
}

export function parseFrontmatterDocument(rawContent: string): {
  data: Record<string, YamlValue>;
  body: string;
} {
  const normalized = rawContent.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return { data: {}, body: normalized.trim() };
  }

  const yamlText = match[1];
  const body = match[2].trim();
  const lines = tokenizeYamlLines(yamlText);
  if (lines.length === 0) {
    return { data: {}, body };
  }

  const parsed = parseYamlBlock(lines, 0, lines[0].indent);
  const data =
    parsed.value && typeof parsed.value === 'object' && !Array.isArray(parsed.value)
      ? parsed.value
      : {};

  return { data, body };
}

export function computeReadTimeMinutes(markdownBody: string): number {
  const stripped = markdownBody
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[^\n]*/g, ''))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ');

  const words = stripped.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function resolveIsoDate(rawIsoDate: string, rawDate: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawIsoDate)) return rawIsoDate;
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;

  const candidate = rawIsoDate || rawDate;
  if (candidate) {
    const parsed = new Date(candidate);
    if (!Number.isNaN(parsed.getTime())) {
      const y = parsed.getUTCFullYear();
      const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
      const d = String(parsed.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }
  return '2025-01-01';
}

function formatDateParts(isoDate: string): { date: string; shortDate: string; year: number } {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { date: isoDate, shortDate: isoDate, year: new Date().getFullYear() };
  }
  const month = MONTHS[parsed.getUTCMonth()];
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return {
    date: `${month} ${day}, ${year}`,
    shortDate: `${month} ${day}`,
    year,
  };
}

function asString(val: YamlValue | undefined, fallback = ''): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return fallback;
}

function asNumber(val: YamlValue | undefined, fallback: number): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (typeof val === 'string' && val.trim() !== '' && !Number.isNaN(Number(val))) {
    return Number(val);
  }
  return fallback;
}

function asStringArray(val: YamlValue | undefined): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => asString(item)).filter(Boolean);
}

function normalizeCategory(raw: string): ArticleCategory {
  const value = raw.trim().toLowerCase();
  return value === 'lesson' || value === 'lessons' ? 'lessons' : 'thoughts';
}

function parseComments(val: YamlValue | undefined): ArticleComment[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is { [key: string]: YamlValue } =>
      Boolean(item && typeof item === 'object' && !Array.isArray(item))
    )
    .map((item, idx) => ({
      id: asString(item.id, `c-${idx + 1}`),
      author: asString(item.author, 'Reader'),
      initials: asString(item.initials, 'RD'),
      role: asString(item.role, 'Reader'),
      timeAgo: asString(item.timeAgo, 'Recently'),
      datetime: asString(item.datetime, ''),
      body: asString(item.body, ''),
      likes: asNumber(item.likes, 0),
      replies: Array.isArray(item.replies)
        ? item.replies
            .filter((r): r is { [key: string]: YamlValue } =>
              Boolean(r && typeof r === 'object' && !Array.isArray(r))
            )
            .map((r, rIdx) => ({
              id: asString(r.id, `r-${idx + 1}-${rIdx + 1}`),
              author: asString(r.author, 'Reader'),
              initials: asString(r.initials, 'RD'),
              role: asString(r.role, 'Reader'),
              timeAgo: asString(r.timeAgo, 'Recently'),
              body: asString(r.body, ''),
              likes: asNumber(r.likes, 0),
            }))
        : undefined,
    }));
}

export function parseMarkdownArticle(filePath: string, rawFile: string, index: number): Article {
  const { data, body } = parseFrontmatterDocument(rawFile);
  const filenameSlug =
    filePath
      .split('/')
      .pop()
      ?.replace(/\.md$/i, '') ?? `post-${index + 1}`;

  const slug = asString(data.slug, filenameSlug);
  const category = normalizeCategory(asString(data.category, 'thoughts'));

  const rawDate = asString(data.date);
  const isoDate = resolveIsoDate(asString(data.isoDate), rawDate);
  const formatted = formatDateParts(isoDate);
  const displayDate = rawDate && !/^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : formatted.date;

  const description = asString(data.description);
  const subtitle = asString(data.subtitle, description);
  const excerpt = asString(data.excerpt, description || subtitle);
  const lessonNumber = data.lessonNumber !== undefined ? asString(data.lessonNumber) : undefined;

  const tags = asStringArray(data.tags);
  const explicitTopics = asStringArray(data.topicSlugs);
  const topicSlugs =
    explicitTopics.length > 0 ? explicitTopics : Array.from(new Set(tags.map(toTopicSlug))).filter(Boolean);

  const evergreen =
    typeof data.evergreen === 'boolean' ? data.evergreen : category === 'lessons';

  return {
    id: asString(data.id, slug),
    slug,
    category,
    ...(lessonNumber ? { lessonNumber } : {}),
    title: asString(data.title, slug),
    subtitle,
    excerpt,
    date: displayDate,
    isoDate,
    year: asNumber(data.year, formatted.year),
    shortDate: asString(data.shortDate, formatted.shortDate),
    readTimeMinutes: computeReadTimeMinutes(body),
    version: asString(data.version, evergreen ? 'v1.0 (evergreen)' : 'v1.0 (seedling)'),
    evergreen,
    curatedRank: asNumber(data.curatedRank, index + 1),
    tags,
    topicSlugs,
    initialLikes: asNumber(data.initialLikes, 0),
    blocks: [],
    content: body,
    initialComments: parseComments(data.initialComments),
  };
}
