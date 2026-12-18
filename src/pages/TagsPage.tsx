import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import { ALL_TAGS } from '../lib/content';
import { buildStaticPageSeo } from '../lib/seo';

export function TagsPage() {
  const seo = useMemo(
    () =>
      buildStaticPageSeo(
        'Tags',
        '/tags/',
        `Explore todas as tags de artigos publicados no ${SITE_CONFIG.title}.`
      ),
    []
  );
  usePageSeo(seo);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Tags' }]}
      mobileTitle="Tags"
    >
      <article className="pt-3">
        <h1
          className="text-[1.85rem] font-normal mb-6"
          style={{ color: 'var(--heading-color)' }}
        >
          Tags
        </h1>

        <div className="flex flex-wrap gap-3">
          {ALL_TAGS.map((tag) => (
            <Link
              key={tag.slug}
              to={`/tags/${tag.slug}/`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[0.92rem] transition-colors"
              style={{
                borderColor: 'var(--tag-border)',
                backgroundColor: 'var(--card-bg)',
                color: 'var(--link-color)'
              }}
            >
              <span>{tag.name}</span>
              <span
                className="text-[0.8rem]"
                style={{ color: 'var(--text-muted-color)' }}
              >
                {tag.posts.length}
              </span>
            </Link>
          ))}
        </div>
      </article>
    </Layout>
  );
}
