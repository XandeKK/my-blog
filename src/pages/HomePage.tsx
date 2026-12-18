import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Pin
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { SITE_CONFIG, withBase } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import { formatDatePtBr, getHomePagePosts } from '../lib/content';
import { buildHomeSeo } from '../lib/seo';

export function HomePage({ pageOverride }: { pageOverride?: number } = {}) {
  const { pageParam } = useParams();
  const parsedPage =
    pageOverride ?? (pageParam ? Number.parseInt(pageParam, 10) : 1);
  const pageNum = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  const { posts, currentPage, totalPages } = getHomePagePosts(pageNum);
  const seo = useMemo(() => buildHomeSeo(currentPage), [currentPage]);
  usePageSeo(seo);

  const pageHref = (num: number) => (num <= 1 ? '/' : `/page${num}/`);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home' }]}
      mobileTitle={SITE_CONFIG.title}
    >
      <div className="space-y-5 mt-3">
        {posts.map((post) => {
          const hasImage = Boolean(post.image?.path);
          return (
            <article
              key={post.slug}
              className="chirpy-card rounded-xl overflow-hidden"
            >
              <Link
                to={post.url}
                className="flex flex-col md:flex-row-reverse group"
              >
                {hasImage && post.image && (
                  <div
                    className="md:w-[40%] shrink-0 overflow-hidden"
                    style={{ background: 'var(--img-bg)' }}
                  >
                    <img
                      src={withBase(post.image.path)}
                      alt={post.image.alt || post.title}
                      loading="lazy"
                      className="w-full h-48 md:h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}

                <div className="flex-1 p-5 md:p-6 flex flex-col justify-between min-w-0">
                  <div>
                    <h1
                      className="text-[1.28rem] font-normal leading-snug mb-2.5 group-hover:underline"
                      style={{ color: 'var(--heading-color)' }}
                    >
                      {post.title}
                    </h1>

                    <p
                      className="text-[0.95rem] leading-relaxed line-clamp-2 mb-4"
                      style={{ color: 'var(--post-list-text-color)' }}
                    >
                      {post.summary}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between gap-3 text-[0.82rem] pt-1"
                    style={{ color: 'var(--text-muted-color)' }}
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <time dateTime={post.date}>
                          {formatDatePtBr(post.date)}
                        </time>
                      </span>

                      {post.categories.length > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>{post.categories.join(', ')}</span>
                        </span>
                      )}
                    </div>

                    {post.pin && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Pin className="w-3.5 h-3.5" />
                        <span>{SITE_CONFIG.locale.pinned}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </article>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Paginação de artigos"
          className="mt-8 flex items-center justify-center gap-2"
        >
          {currentPage > 1 ? (
            <Link
              to={pageHref(currentPage - 1)}
              aria-label="Página anterior"
              className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
              style={{
                borderColor: 'var(--btn-border-color)',
                color: 'var(--btn-paginator-text-color)'
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="w-9 h-9 rounded-full border flex items-center justify-center opacity-40"
              style={{
                borderColor: 'var(--btn-border-color)',
                color: 'var(--btn-paginator-text-color)'
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </span>
          )}

          {Array.from({ length: totalPages }, (_, idx) => {
            const num = idx + 1;
            const active = num === currentPage;
            return (
              <Link
                key={num}
                to={pageHref(num)}
                aria-current={active ? 'page' : undefined}
                className="w-9 h-9 rounded-full border text-[0.9rem] font-medium flex items-center justify-center transition-colors"
                style={{
                  borderColor: active
                    ? 'var(--link-color)'
                    : 'var(--btn-border-color)',
                  backgroundColor: active
                    ? 'var(--link-color)'
                    : 'transparent',
                  color: active ? '#ffffff' : 'var(--btn-paginator-text-color)'
                }}
              >
                {num}
              </Link>
            );
          })}

          {currentPage < totalPages ? (
            <Link
              to={pageHref(currentPage + 1)}
              aria-label="Próxima página"
              className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
              style={{
                borderColor: 'var(--btn-border-color)',
                color: 'var(--btn-paginator-text-color)'
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="w-9 h-9 rounded-full border flex items-center justify-center opacity-40"
              style={{
                borderColor: 'var(--btn-border-color)',
                color: 'var(--btn-paginator-text-color)'
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </span>
          )}
        </nav>
      )}
    </Layout>
  );
}
