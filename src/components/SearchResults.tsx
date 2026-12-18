import { Link } from 'react-router-dom';
import { FolderOpen, Tag } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { searchPosts, TRENDING_TAGS } from '../lib/content';

interface SearchResultsProps {
  query: string;
  onNavigate: () => void;
}

export function SearchResults({ query, onNavigate }: SearchResultsProps) {
  const trimmed = query.trim();
  const results = trimmed ? searchPosts(trimmed) : [];

  return (
    <section aria-label="Resultados da busca" className="py-4 px-1 md:px-2">
      {!trimmed ? (
        <div className="max-w-xl">
          <h2 className="panel-heading mb-4">
            {SITE_CONFIG.locale.trendingTags}
          </h2>
          <div className="flex flex-wrap gap-2">
            {TRENDING_TAGS.map((tag) => (
              <Link
                key={tag.slug}
                to={`/tags/${tag.slug}/`}
                onClick={onNavigate}
                className="px-3 py-1.5 rounded-lg text-[0.88rem] border transition-colors"
                style={{
                  borderColor: 'var(--tag-border)',
                  backgroundColor: 'var(--search-tag-bg)',
                  color: 'var(--text-muted-color)'
                }}
              >
                {tag.name}
              </Link>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <p
          className="mt-12 text-center text-[1rem]"
          style={{ color: 'var(--text-muted-color)' }}
        >
          {SITE_CONFIG.locale.searchNoResults}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
          {results.map((post) => (
            <article key={post.slug}>
              <header>
                <h2 className="text-[1.25rem] font-normal leading-snug mb-1.5">
                  <Link
                    to={post.url}
                    onClick={onNavigate}
                    className="hover:underline"
                    style={{ color: 'var(--link-color)' }}
                  >
                    {post.title}
                  </Link>
                </h2>

                <div
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.84rem] mb-2"
                  style={{ color: 'var(--text-muted-color)' }}
                >
                  {post.categories.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <FolderOpen className="w-3.5 h-3.5" />
                      {post.categories.join(', ')}
                    </span>
                  )}
                  {post.tags.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      {post.tags.join(', ')}
                    </span>
                  )}
                </div>
              </header>

              <p
                className="text-[0.94rem] leading-relaxed line-clamp-3"
                style={{ color: 'var(--text-muted-color)' }}
              >
                {post.summary}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
