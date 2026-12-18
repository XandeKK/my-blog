import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Folder, FolderOpen } from 'lucide-react';
import { Layout } from '../components/Layout';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import { TOP_CATEGORIES } from '../lib/content';
import { buildStaticPageSeo } from '../lib/seo';

export function CategoriesPage() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(TOP_CATEGORIES.map((c) => [c.slug, true]))
  );

  const seo = useMemo(
    () =>
      buildStaticPageSeo(
        'Categorias',
        '/categories/',
        `Explore todas as categorias de artigos do ${SITE_CONFIG.title}.`
      ),
    []
  );
  usePageSeo(seo);

  const toggleCategory = (slug: string) => {
    setExpanded((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Categorias' }]}
      mobileTitle="Categorias"
    >
      <article className="pt-3">
        <h1
          className="text-[1.85rem] font-normal mb-6"
          style={{ color: 'var(--heading-color)' }}
        >
          Categorias
        </h1>

        <div className="space-y-4">
          {TOP_CATEGORIES.map((cat) => {
            const subs = cat.subCategories || [];
            const hasSubs = subs.length > 0;
            const isOpen = Boolean(expanded[cat.slug]);

            return (
              <div
                key={cat.slug}
                className="rounded-xl border overflow-hidden"
                style={{
                  borderColor: 'var(--categories-border)',
                  backgroundColor: 'var(--card-bg)'
                }}
              >
                <div
                  className="px-4 py-3 flex items-center justify-between"
                  style={{ backgroundColor: 'var(--card-header-bg)' }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {hasSubs ? (
                      <FolderOpen
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--text-muted-color)' }}
                      />
                    ) : (
                      <Folder
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--text-muted-color)' }}
                      />
                    )}

                    <Link
                      to={`/categories/${cat.slug}/`}
                      className="font-medium hover:underline truncate"
                      style={{ color: 'var(--link-color)' }}
                    >
                      {cat.name}
                    </Link>

                    <span
                      className="text-[0.82rem] shrink-0"
                      style={{ color: 'var(--text-muted-color)' }}
                    >
                      {hasSubs
                        ? `${subs.length} ${SITE_CONFIG.locale.categoriesMeasure}, `
                        : ''}
                      {cat.posts.length} {SITE_CONFIG.locale.postsMeasure}
                    </span>
                  </div>

                  {hasSubs ? (
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.slug)}
                      aria-expanded={isOpen}
                      aria-label={`Alternar subcategorias de ${cat.name}`}
                      className="p-1 rounded-md cursor-pointer"
                      style={{ color: 'var(--text-muted-color)' }}
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  ) : (
                    <ChevronRight
                      className="w-4 h-4 opacity-35"
                      style={{ color: 'var(--text-muted-color)' }}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {hasSubs && isOpen && (
                  <ul
                    className="divide-y"
                    style={{ borderColor: 'var(--categories-border)' }}
                  >
                    {subs.map((sub) => (
                      <li
                        key={sub.slug}
                        className="pl-9 pr-4 py-2.5 flex items-center gap-2.5 text-[0.94rem]"
                      >
                        <Folder
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--text-muted-color)' }}
                        />
                        <Link
                          to={`/categories/${sub.slug}/`}
                          className="hover:underline"
                          style={{ color: 'var(--link-color)' }}
                        >
                          {sub.name}
                        </Link>
                        <span
                          className="text-[0.82rem]"
                          style={{ color: 'var(--text-muted-color)' }}
                        >
                          {sub.posts.length} {SITE_CONFIG.locale.postsMeasure}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </Layout>
  );
}
