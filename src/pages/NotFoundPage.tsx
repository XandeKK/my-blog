import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import { buildStaticPageSeo } from '../lib/seo';

export function NotFoundPage() {
  const seo = useMemo(
    () =>
      buildStaticPageSeo(
        '404: Página não encontrada',
        '/404.html',
        SITE_CONFIG.locale.notFoundStatement,
        'WebPage',
        true
      ),
    []
  );
  usePageSeo(seo);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: '404' }]}
      mobileTitle="404"
    >
      <article className="pt-6 pb-10">
        <h1
          className="text-[2.2rem] font-normal mb-4"
          style={{ color: 'var(--heading-color)' }}
        >
          404
        </h1>
        <p
          className="text-[1.1rem] mb-6"
          style={{ color: 'var(--text-muted-color)' }}
        >
          {SITE_CONFIG.locale.notFoundStatement}
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 rounded-lg border text-[0.95rem] font-medium transition-colors"
          style={{
            borderColor: 'var(--btn-border-color)',
            color: 'var(--link-color)'
          }}
        >
          Voltar para a página inicial
        </Link>
      </article>
    </Layout>
  );
}
