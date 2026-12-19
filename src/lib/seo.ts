import { SITE_CONFIG, toAbsoluteUrl } from '../config/site';
import type { BlogPost, SeoMeta, TaxonomyEntry } from '../types/blog';

const DEFAULT_OG_IMAGE = toAbsoluteUrl(SITE_CONFIG.avatar);

export function buildHomeSeo(page = 1): SeoMeta {
  const isFirst = page <= 1;
  const route = isFirst ? '/' : `/page${page}/`;
  const canonical = toAbsoluteUrl(route);
  const title = isFirst
    ? SITE_CONFIG.title
    : `Página ${page} | ${SITE_CONFIG.title}`;

  return {
    title,
    description: SITE_CONFIG.description,
    canonical,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: SITE_CONFIG.title,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_CONFIG.title,
        description: SITE_CONFIG.description,
        url: toAbsoluteUrl('/'),
        inLanguage: SITE_CONFIG.lang,
        author: {
          '@type': 'Person',
          name: SITE_CONFIG.author.name,
          url: SITE_CONFIG.author.url
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: SITE_CONFIG.title,
        description: SITE_CONFIG.description,
        url: toAbsoluteUrl('/'),
        inLanguage: SITE_CONFIG.lang
      }
    ]
  };
}

export function buildPostSeo(post: BlogPost): SeoMeta {
  const canonical = toAbsoluteUrl(post.url);
  const ogImage = post.image?.path
    ? toAbsoluteUrl(post.image.path)
    : undefined;
  const description = post.description || post.summary;

  return {
    title: `${post.title} | ${SITE_CONFIG.title}`,
    description,
    canonical,
    ogType: 'article',
    ogImage,
    ogImageAlt: ogImage ? post.image?.alt || post.title : undefined,
    publishedTime: `${post.date}T00:00:00-03:00`,
    modifiedTime: `${post.lastModifiedAt || post.date}T00:00:00-03:00`,
    author: post.author,
    tags: post.tags,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description,
        image: ogImage,
        datePublished: `${post.date}T00:00:00-03:00`,
        dateModified: `${post.lastModifiedAt || post.date}T00:00:00-03:00`,
        inLanguage: SITE_CONFIG.lang,
        wordCount: post.wordCount,
        keywords: post.tags.join(', '),
        articleSection: post.categories[0] || undefined,
        author: {
          '@type': 'Person',
          name: post.author,
          url: post.authorUrl || SITE_CONFIG.author.url
        },
        publisher: {
          '@type': 'Person',
          name: SITE_CONFIG.author.name,
          url: toAbsoluteUrl('/')
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonical
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: toAbsoluteUrl('/')
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: post.title,
            item: canonical
          }
        ]
      }
    ]
  };
}

export function buildTaxonomySeo(
  type: 'category' | 'tag',
  entry: TaxonomyEntry
): SeoMeta {
  const sectionLabel = type === 'category' ? 'Categorias' : 'Tags';
  const sectionPath = type === 'category' ? '/categories/' : '/tags/';
  const route = `${sectionPath}${entry.slug}/`;
  const canonical = toAbsoluteUrl(route);
  const description =
    type === 'category'
      ? `Artigos publicados na categoria ${entry.name} no ${SITE_CONFIG.title}.`
      : `Artigos marcados com a tag ${entry.name} no ${SITE_CONFIG.title}.`;

  return {
    title: `${entry.name} | ${SITE_CONFIG.title}`,
    description,
    canonical,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `${entry.name} — ${sectionLabel}`,
        description,
        url: canonical,
        inLanguage: SITE_CONFIG.lang
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: toAbsoluteUrl('/') },
          {
            '@type': 'ListItem',
            position: 2,
            name: sectionLabel,
            item: toAbsoluteUrl(sectionPath)
          },
          { '@type': 'ListItem', position: 3, name: entry.name, item: canonical }
        ]
      }
    ]
  };
}

export function buildStaticPageSeo(
  title: string,
  route: string,
  description: string,
  schemaType: 'CollectionPage' | 'AboutPage' | 'WebPage' = 'CollectionPage',
  noindex = false
): SeoMeta {
  const canonical = toAbsoluteUrl(route);
  return {
    title: `${title} | ${SITE_CONFIG.title}`,
    description,
    canonical,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    noindex,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: title,
        description,
        url: canonical,
        inLanguage: SITE_CONFIG.lang
      }
    ]
  };
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSeoHeadTags(meta: SeoMeta): string {
  const tags: string[] = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.title)}" />`,
    `<meta property="og:locale" content="${SITE_CONFIG.ogLocale}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
    ...(meta.ogImage
      ? [
          `<meta name="image" property="og:image" content="${escapeAttr(meta.ogImage)}" />`,
          `<meta property="og:image:secure_url" content="${escapeAttr(meta.ogImage)}" />`
        ]
      : []),
    ...(meta.ogImage && meta.ogImageAlt
      ? [`<meta property="og:image:alt" content="${escapeAttr(meta.ogImageAlt)}" />`]
      : []),
    `<meta name="twitter:card" content="${meta.ogImage && meta.ogType === 'article' ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    ...(meta.ogImage
      ? [`<meta name="twitter:image" content="${escapeAttr(meta.ogImage)}" />`]
      : [])
  ];

  if (meta.noindex) {
    tags.push('<meta name="robots" content="noindex, follow" />');
  }
  if (meta.publishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeAttr(meta.publishedTime)}" />`
    );
  }
  if (meta.modifiedTime) {
    tags.push(
      `<meta property="article:modified_time" content="${escapeAttr(meta.modifiedTime)}" />`
    );
  }
  if (meta.author) {
    tags.push(
      `<meta property="article:author" content="${escapeAttr(meta.author)}" />`
    );
  }
  if (meta.tags) {
    for (const t of meta.tags) {
      tags.push(`<meta property="article:tag" content="${escapeAttr(t)}" />`);
    }
  }
  for (const schema of meta.jsonLd) {
    const safeJson = JSON.stringify(schema).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">${safeJson}</script>`);
  }

  return tags.join('\n    ');
}
