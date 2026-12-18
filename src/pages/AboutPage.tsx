import { useMemo } from 'react';
import { Layout } from '../components/Layout';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import { getPageBySlug } from '../lib/content';
import { buildStaticPageSeo } from '../lib/seo';

export function AboutPage() {
  const page = getPageBySlug('about');

  const seo = useMemo(
    () =>
      buildStaticPageSeo(
        'Sobre',
        '/about/',
        page?.plainText.slice(0, 155) ||
          `Sobre ${SITE_CONFIG.author.name} e o ${SITE_CONFIG.title}.`,
        'AboutPage'
      ),
    [page]
  );
  usePageSeo(seo);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Sobre' }]}
      mobileTitle="Sobre"
    >
      <article className="pt-3">
        <h1
          className="text-[1.85rem] font-normal mb-6"
          style={{ color: 'var(--heading-color)' }}
        >
          Sobre
        </h1>

        <div
          className="post-content"
          dangerouslySetInnerHTML={{ __html: page?.html || '' }}
        />
      </article>
    </Layout>
  );
}
