import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { RECENTLY_UPDATED_POSTS, TRENDING_TAGS } from '../lib/content';
import type { TocHeading } from '../types/blog';
import { DesktopToc } from './TableOfContents';

interface RightPanelProps {
  tocHeadings?: TocHeading[];
}

export function RightPanel({ tocHeadings }: RightPanelProps) {
  return (
    <aside
      aria-label="Painel lateral"
      className="hidden xl:block w-[270px] shrink-0 pl-6 pt-6"
      style={{ color: 'var(--text-muted-color)' }}
    >
      {/* Recently Updated */}
      <section
        aria-label={SITE_CONFIG.locale.recentlyUpdated}
        className="border-l pl-4 mb-8"
        style={{ borderColor: 'var(--main-border-color)' }}
      >
        <h2 className="panel-heading mb-3">
          {SITE_CONFIG.locale.recentlyUpdated}
        </h2>
        <ul className="space-y-2 text-[0.86rem]">
          {RECENTLY_UPDATED_POSTS.map((post) => (
            <li key={post.slug} className="truncate">
              <Link
                to={post.url}
                title={post.title}
                className="transition-colors hover:underline"
                style={{ color: 'var(--text-muted-color)' }}
              >
                {post.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Trending Tags */}
      <section
        aria-label={SITE_CONFIG.locale.trendingTags}
        className="border-l pl-4"
        style={{ borderColor: 'var(--main-border-color)' }}
      >
        <h2 className="panel-heading mb-3">
          {SITE_CONFIG.locale.trendingTags}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {TRENDING_TAGS.map((tag) => (
            <Link
              key={tag.slug}
              to={`/tags/${tag.slug}/`}
              className="px-2.5 py-1 rounded-xl border text-[0.8rem] transition-colors"
              style={{
                borderColor: 'var(--tag-border)',
                color: 'var(--text-muted-color)'
              }}
            >
              {tag.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Sticky Post Table of Contents */}
      {tocHeadings && tocHeadings.length > 0 && (
        <DesktopToc headings={tocHeadings} />
      )}
    </aside>
  );
}
