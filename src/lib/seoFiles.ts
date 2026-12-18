import { SITE_CONFIG, toAbsoluteUrl } from '../config/site';
import {
  ALL_CATEGORIES,
  ALL_POSTS,
  ALL_TAGS,
  TOTAL_HOME_PAGES
} from './content';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(): string {
  const latestDate = ALL_POSTS[0]?.lastModifiedAt || ALL_POSTS[0]?.date || '2026-07-05';
  const urls: { loc: string; lastmod?: string; changefreq: string; priority: string }[] = [
    { loc: toAbsoluteUrl('/'), lastmod: latestDate, changefreq: 'weekly', priority: '1.0' },
    { loc: toAbsoluteUrl('/categories/'), lastmod: latestDate, changefreq: 'weekly', priority: '0.7' },
    { loc: toAbsoluteUrl('/tags/'), lastmod: latestDate, changefreq: 'weekly', priority: '0.7' },
    { loc: toAbsoluteUrl('/archives/'), lastmod: latestDate, changefreq: 'weekly', priority: '0.7' },
    { loc: toAbsoluteUrl('/about/'), lastmod: latestDate, changefreq: 'monthly', priority: '0.6' }
  ];

  for (let p = 2; p <= TOTAL_HOME_PAGES; p += 1) {
    urls.push({
      loc: toAbsoluteUrl(`/page${p}/`),
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '0.6'
    });
  }

  for (const post of ALL_POSTS) {
    urls.push({
      loc: toAbsoluteUrl(post.url),
      lastmod: post.lastModifiedAt || post.date,
      changefreq: 'monthly',
      priority: '0.9'
    });
  }

  for (const cat of ALL_CATEGORIES) {
    urls.push({
      loc: toAbsoluteUrl(`/categories/${cat.slug}/`),
      lastmod: cat.posts[0]?.date || latestDate,
      changefreq: 'weekly',
      priority: '0.6'
    });
  }

  for (const tag of ALL_TAGS) {
    urls.push({
      loc: toAbsoluteUrl(`/tags/${tag.slug}/`),
      lastmod: tag.posts[0]?.date || latestDate,
      changefreq: 'weekly',
      priority: '0.5'
    });
  }

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

export function generateFeedXml(): string {
  const siteHome = toAbsoluteUrl('/');
  const feedUrl = toAbsoluteUrl('/feed.xml');
  const latestPost = ALL_POSTS[0];
  const updated = latestPost
    ? `${latestPost.lastModifiedAt || latestPost.date}T00:00:00-03:00`
    : new Date().toISOString();
  const year = new Date().getFullYear();

  const entries = ALL_POSTS.slice(0, 10)
    .map((post) => {
      const postUrl = toAbsoluteUrl(post.url);
      const published = `${post.date}T00:00:00-03:00`;
      const mod = `${post.lastModifiedAt || post.date}T00:00:00-03:00`;
      const categoriesXml = post.categories
        .map((c) => `    <category term="${escapeXml(c)}" />`)
        .join('\n');
      const summary =
        post.plainText.length > 400
          ? `${post.plainText.slice(0, 400).trim()}...`
          : post.plainText;

      return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${escapeXml(postUrl)}" rel="alternate" type="text/html" title="${escapeXml(post.title)}" />
    <published>${published}</published>
    <updated>${mod}</updated>
    <id>${escapeXml(postUrl)}</id>
    <content type="html">${escapeXml(post.html)}</content>
    <author>
      <name>${escapeXml(post.author)}</name>
    </author>
${categoriesXml}
    <summary>${escapeXml(summary)}</summary>
  </entry>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${escapeXml(siteHome)}</id>
  <title>${escapeXml(SITE_CONFIG.title)}</title>
  <subtitle>${escapeXml(SITE_CONFIG.tagline)}</subtitle>
  <updated>${updated}</updated>
  <author>
    <name>${escapeXml(SITE_CONFIG.author.name)}</name>
    <uri>${escapeXml(siteHome)}</uri>
  </author>
  <link rel="self" type="application/atom+xml" href="${escapeXml(feedUrl)}" />
  <link rel="alternate" type="text/html" hreflang="${SITE_CONFIG.lang}" href="${escapeXml(siteHome)}" />
  <rights>© ${year} ${escapeXml(SITE_CONFIG.author.name)}</rights>
  <icon>${escapeXml(toAbsoluteUrl('/assets/img/favicons/favicon.ico'))}</icon>
  <logo>${escapeXml(toAbsoluteUrl('/assets/img/favicons/favicon-96x96.png'))}</logo>
${entries}
</feed>
`;
}

export function generateRobotsTxt(): string {
  return `User-agent: *
Disallow: /norobots/

Sitemap: ${toAbsoluteUrl('/sitemap.xml')}
`;
}
