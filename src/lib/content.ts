import { AUTHORS, SITE_CONFIG } from '../config/site';
import {
  parseFrontMatter,
  renderMarkdown,
  slugifyUrl,
  stripHtml
} from './markdown';
import type {
  ArchiveYearGroup,
  BlogPost,
  PostImage,
  SitePage,
  TaxonomyEntry
} from '../types/blog';

const rawPostModules = import.meta.glob('../../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

const rawPageModules = import.meta.glob('../../content/pages/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

function normalizeDateString(rawDate: unknown, fallbackDate: string): string {
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    const y = rawDate.getUTCFullYear();
    const m = String(rawDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(rawDate.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof rawDate === 'string') {
    const match = rawDate.trim().match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  return fallbackDate;
}

function dateToTimestamp(dateStr: string): number {
  return Date.parse(`${dateStr}T12:00:00Z`);
}

export function formatDatePtBr(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}

export function formatDay(dateStr: string): string {
  return dateStr.split('-')[2] || '01';
}

export function formatMonthShortPtBr(dateStr: string): string {
  const months = [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez'
  ];
  const monthIdx = Number.parseInt(dateStr.split('-')[1] || '1', 10) - 1;
  return months[monthIdx] || 'Jan';
}

function parseImageField(rawImage: unknown): PostImage | undefined {
  if (!rawImage) return undefined;
  if (typeof rawImage === 'string') {
    return { path: rawImage };
  }
  if (typeof rawImage === 'object') {
    const obj = rawImage as Record<string, unknown>;
    if (typeof obj.path === 'string' && obj.path.trim()) {
      return {
        path: obj.path.trim(),
        alt: typeof obj.alt === 'string' ? obj.alt : undefined,
        lqip: typeof obj.lqip === 'string' ? obj.lqip : undefined,
        noBg: Boolean(obj.no_bg)
      };
    }
  }
  return undefined;
}

function resolveAuthor(rawAuthor: unknown): { name: string; url?: string } {
  if (typeof rawAuthor === 'string' && rawAuthor.trim()) {
    const found = AUTHORS[rawAuthor.trim()];
    if (found) return found;
    return { name: rawAuthor.trim() };
  }
  return { name: SITE_CONFIG.author.name, url: SITE_CONFIG.author.url };
}

function loadAllPosts(): BlogPost[] {
  const posts: BlogPost[] = [];

  for (const [modulePath, raw] of Object.entries(rawPostModules)) {
    const filename = modulePath.split('/').pop() || '';
    const match = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
    if (!match) continue;

    const [, fileDate, slug] = match;
    const { data, content } = parseFrontMatter(raw);
    const date = normalizeDateString(data.date, fileDate);
    const lastModifiedAt = data.last_modified_at
      ? normalizeDateString(data.last_modified_at, date)
      : undefined;

    const { html, headings } = renderMarkdown(content);
    const plainText = stripHtml(html);
    const wordCount = plainText ? plainText.split(/\s+/).length : 0;
    const readingTimeMinutes = Math.max(1, Math.floor(wordCount / 180));
    const description =
      typeof data.description === 'string' ? data.description.trim() : '';
    const summary =
      description ||
      (plainText.length > 200
        ? `${plainText.slice(0, 200).trim()}...`
        : plainText);

    const categories = Array.isArray(data.categories)
      ? data.categories.map(String)
      : typeof data.category === 'string'
        ? [data.category]
        : [];

    const tags = Array.isArray(data.tags)
      ? data.tags.map(String)
      : typeof data.tag === 'string'
        ? [data.tag]
        : [];

    const author = resolveAuthor(data.author);
    const toc =
      SITE_CONFIG.toc &&
      data.toc !== false &&
      headings.some((h) => h.level === 2 || h.level === 3);

    posts.push({
      slug,
      filename,
      url: `/posts/${slug}/`,
      title: typeof data.title === 'string' ? data.title : slug,
      description,
      date,
      dateTimestamp: dateToTimestamp(date),
      lastModifiedAt,
      author: author.name,
      authorUrl: author.url,
      categories,
      tags,
      image: parseImageField(data.image),
      pin: Boolean(data.pin),
      hidden: Boolean(data.hidden),
      comments: data.comments !== false,
      toc,
      headings,
      html,
      plainText,
      summary,
      wordCount,
      readingTimeMinutes
    });
  }

  posts.sort((a, b) => {
    if (b.dateTimestamp !== a.dateTimestamp) {
      return b.dateTimestamp - a.dateTimestamp;
    }
    return b.filename.localeCompare(a.filename);
  });

  return posts;
}

function loadAllPages(): SitePage[] {
  const pages: SitePage[] = [];

  for (const [modulePath, raw] of Object.entries(rawPageModules)) {
    const filename = modulePath.split('/').pop() || '';
    const slug = filename.replace(/\.md$/, '');
    const { data, content } = parseFrontMatter(raw);
    const { html } = renderMarkdown(content);
    const plainText = stripHtml(html);

    pages.push({
      slug,
      url: `/${slug}/`,
      title:
        typeof data.title === 'string'
          ? data.title
          : slug === 'about'
            ? 'Sobre'
            : slug.charAt(0).toUpperCase() + slug.slice(1),
      icon: typeof data.icon === 'string' ? data.icon : 'info',
      order: Number(data.order ?? 99),
      html,
      plainText
    });
  }

  pages.sort((a, b) => a.order - b.order);
  return pages;
}

export const ALL_POSTS: BlogPost[] = loadAllPosts();
export const ALL_PAGES: SitePage[] = loadAllPages();

export const VISIBLE_HOME_POSTS: BlogPost[] = [
  ...ALL_POSTS.filter((p) => p.pin),
  ...ALL_POSTS.filter((p) => !p.pin && !p.hidden)
];

export const TOTAL_HOME_PAGES: number = Math.max(
  1,
  Math.ceil(VISIBLE_HOME_POSTS.length / SITE_CONFIG.paginate)
);

export function getHomePagePosts(page: number): {
  posts: BlogPost[];
  currentPage: number;
  totalPages: number;
} {
  const currentPage = Math.min(Math.max(1, page), TOTAL_HOME_PAGES);
  const start = (currentPage - 1) * SITE_CONFIG.paginate;
  return {
    posts: VISIBLE_HOME_POSTS.slice(start, start + SITE_CONFIG.paginate),
    currentPage,
    totalPages: TOTAL_HOME_PAGES
  };
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return ALL_POSTS.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  previous: BlogPost | null;
  next: BlogPost | null;
} {
  const idx = ALL_POSTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { previous: null, next: null };
  // Consistent with Jekyll Chirpy: previous = older post, next = newer post
  return {
    previous: idx < ALL_POSTS.length - 1 ? ALL_POSTS[idx + 1] : null,
    next: idx > 0 ? ALL_POSTS[idx - 1] : null
  };
}

export function getRelatedPosts(currentPost: BlogPost, limit = 3): BlogPost[] {
  return ALL_POSTS.filter((p) => p.slug !== currentPost.slug)
    .map((p) => {
      let score = 0;
      for (const tag of p.tags) {
        if (currentPost.tags.includes(tag)) score += 1;
      }
      for (const cat of p.categories) {
        if (currentPost.categories.includes(cat)) score += 0.5;
      }
      return { post: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.post.dateTimestamp - a.post.dateTimestamp;
    })
    .slice(0, limit)
    .map((entry) => entry.post);
}

function buildCategories(): TaxonomyEntry[] {
  const map = new Map<string, TaxonomyEntry>();
  for (const post of ALL_POSTS) {
    for (const cat of post.categories) {
      if (!map.has(cat)) {
        map.set(cat, { name: cat, slug: slugifyUrl(cat), posts: [] });
      }
      map.get(cat)!.posts.push(post);
    }
  }

  const all = [...map.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
  );

  // Attach sub-categories if any post has [Parent, Child]
  for (const entry of all) {
    const subSet = new Set<string>();
    for (const post of entry.posts) {
      if (post.categories[0] === entry.name && post.categories[1]) {
        subSet.add(post.categories[1]);
      }
    }
    if (subSet.size > 0) {
      entry.subCategories = [...subSet]
        .sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }))
        .map((name) => map.get(name)!)
        .filter(Boolean);
    }
  }

  return all;
}

function buildTags(): TaxonomyEntry[] {
  const map = new Map<string, TaxonomyEntry>();
  for (const post of ALL_POSTS) {
    for (const tag of post.tags) {
      if (!map.has(tag)) {
        map.set(tag, { name: tag, slug: slugifyUrl(tag), posts: [] });
      }
      map.get(tag)!.posts.push(post);
    }
  }
  return [...map.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
  );
}

export const ALL_CATEGORIES: TaxonomyEntry[] = buildCategories();
export const TOP_CATEGORIES: TaxonomyEntry[] = ALL_CATEGORIES.filter((cat) =>
  cat.posts.some((p) => p.categories[0] === cat.name)
);

export const ALL_TAGS: TaxonomyEntry[] = buildTags();

export const TRENDING_TAGS: TaxonomyEntry[] = [...ALL_TAGS]
  .sort((a, b) => {
    if (b.posts.length !== a.posts.length) {
      return b.posts.length - a.posts.length;
    }
    return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
  })
  .slice(0, 10);

export const RECENTLY_UPDATED_POSTS: BlogPost[] = [...ALL_POSTS]
  .sort((a, b) => {
    const aTime = dateToTimestamp(a.lastModifiedAt || a.date);
    const bTime = dateToTimestamp(b.lastModifiedAt || b.date);
    return bTime - aTime;
  })
  .slice(0, 5);

export function getCategoryBySlug(slug: string): TaxonomyEntry | undefined {
  const target = decodeURIComponent(slug).toLowerCase();
  return ALL_CATEGORIES.find(
    (c) => c.slug === target || c.name.toLowerCase() === target
  );
}

export function getTagBySlug(slug: string): TaxonomyEntry | undefined {
  const target = decodeURIComponent(slug).toLowerCase();
  return ALL_TAGS.find(
    (t) => t.slug === target || t.name.toLowerCase() === target
  );
}

export function getPageBySlug(slug: string): SitePage | undefined {
  return ALL_PAGES.find((p) => p.slug === slug);
}

export const ARCHIVES_BY_YEAR: ArchiveYearGroup[] = (() => {
  const groups = new Map<number, BlogPost[]>();
  for (const post of ALL_POSTS) {
    const year = Number.parseInt(post.date.split('-')[0], 10);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(post);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, posts]) => ({ year, posts }));
})();

function normalizeSearch(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function searchPosts(query: string): BlogPost[] {
  const trimmed = normalizeSearch(query.trim());
  if (!trimmed) return [];
  const terms = trimmed.split(/\s+/).filter(Boolean);

  return ALL_POSTS.filter((post) => {
    const haystack = normalizeSearch(
      `${post.title} ${post.categories.join(' ')} ${post.tags.join(' ')} ${post.description} ${post.plainText}`
    );
    return terms.every((term) => haystack.includes(term));
  });
}

export function getAllStaticRoutes(): string[] {
  const routes: string[] = ['/', '/categories/', '/tags/', '/archives/', '/about/'];

  for (let p = 2; p <= TOTAL_HOME_PAGES; p += 1) {
    routes.push(`/page${p}/`);
  }
  for (const post of ALL_POSTS) {
    routes.push(post.url);
  }
  for (const cat of ALL_CATEGORIES) {
    routes.push(`/categories/${cat.slug}/`);
  }
  for (const tag of ALL_TAGS) {
    routes.push(`/tags/${tag.slug}/`);
  }

  return routes;
}
