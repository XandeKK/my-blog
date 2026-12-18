import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import {
  ARCHIVES_BY_YEAR,
  formatDay,
  formatMonthShortPtBr
} from '../lib/content';
import { buildStaticPageSeo } from '../lib/seo';

export function ArchivesPage() {
  const seo = useMemo(
    () =>
      buildStaticPageSeo(
        'Arquivos',
        '/archives/',
        `Linha do tempo cronológica de todos os artigos publicados no ${SITE_CONFIG.title}.`
      ),
    []
  );
  usePageSeo(seo);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Arquivos' }]}
      mobileTitle="Arquivos"
    >
      <article className="pt-3">
        <h1
          className="text-[1.85rem] font-normal mb-6"
          style={{ color: 'var(--heading-color)' }}
        >
          Arquivos
        </h1>

        <div className="space-y-8">
          {ARCHIVES_BY_YEAR.map((group) => (
            <section key={group.year}>
              <time
                className="block text-[1.45rem] font-normal mb-3 pl-2"
                style={{
                  fontFamily: "'Lato', sans-serif",
                  color: 'var(--heading-color)'
                }}
              >
                {group.year}
              </time>

              <ul className="archive-year-list space-y-1">
                {group.posts.map((post, idx) => (
                  <li
                    key={post.slug}
                    className="archive-item-dot flex items-baseline py-2.5 pr-3 rounded-md"
                    style={{
                      backgroundColor:
                        idx % 2 === 0 ? 'var(--tb-odd-bg)' : 'transparent'
                    }}
                  >
                    <div className="w-[4.5rem] shrink-0 text-right pr-4 whitespace-nowrap">
                      <span
                        className="text-[0.95rem] font-medium"
                        style={{ color: 'var(--text-color)' }}
                      >
                        {formatDay(post.date)}
                      </span>
                      <span
                        className="text-[0.8rem] ml-1"
                        style={{ color: 'var(--text-muted-color)' }}
                      >
                        {formatMonthShortPtBr(post.date)}
                      </span>
                    </div>

                    <Link
                      to={post.url}
                      className="pl-7 text-[1.02rem] hover:underline leading-snug"
                      style={{ color: 'var(--link-color)' }}
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </article>
    </Layout>
  );
}
