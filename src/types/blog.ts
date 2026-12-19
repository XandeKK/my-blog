export interface PostImage {
  path: string;
  alt?: string;
  lqip?: string;
  noBg?: boolean;
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export interface BlogPost {
  slug: string;
  filename: string;
  url: string;
  title: string;
  description: string;
  date: string; // ISO YYYY-MM-DD
  dateTimestamp: number;
  lastModifiedAt?: string;
  author: string;
  authorUrl?: string;
  categories: string[];
  tags: string[];
  image?: PostImage;
  pin: boolean;
  hidden: boolean;
  comments: boolean;
  toc: boolean;
  headings: TocHeading[];
  html: string;
  plainText: string;
  summary: string;
  wordCount: number;
  readingTimeMinutes: number;
}

export interface SitePage {
  slug: string;
  url: string;
  title: string;
  icon: string;
  order: number;
  html: string;
  plainText: string;
}

export interface TaxonomyEntry {
  name: string;
  slug: string;
  posts: BlogPost[];
  subCategories?: TaxonomyEntry[];
}

export interface ArchiveYearGroup {
  year: number;
  posts: BlogPost[];
}

export interface SeoMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  tags?: string[];
  noindex?: boolean;
  jsonLd: Record<string, unknown>[];
}
