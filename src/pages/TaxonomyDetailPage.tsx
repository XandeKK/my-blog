import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FolderOpen, Tag } from 'lucide-react';
import { Layout } from '../components/Layout';
import { usePageSeo } from '../context/SeoContext';
import {
  formatDatePtBr,
  getCategoryBySlug,
  getTagBySlug
} from '../lib/content';
import { buildTaxonomySeo } from '../lib/seo';
import type { TaxonomyEntry } from '../types/blog';
import { NotFoundPage } from './NotFoundPage';

export function TaxonomyDetailPage({ type }: { type: 'category' | 'tag' }) {
  const { slug = '' } = useParams();
  const entry =
    type === 'category' ? getCategoryBySlug(slug) : getTagBySlug(slug);

  if (!entry) {
    return <NotFoundPage />;
  }

  return <TaxonomyDetailView type={type} entry={entry} />;
}

function TaxonomyDetailView({
  type,
  entry
}: {
  type: 'category' | 'tag';
  entry: TaxonomyEntry;
}) {
  const seo = useMemo(() => buildTaxonomySeo(type, entry), [type, entry]);
  usePageSeo(seo);

  const sectionLabel = type === 'category' ? 'Categorias' : 'Tags';
  const sectionTo = type === 'category' ? '/categories/' : '/tags/';
  const mobileTitle = type === 'category' ? 'Categoria' : 'Tag';

  return (
    <Layout
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: sectionLabel, to: sectionTo },
        { label: entry.name }
      ]}
      mobileTitle={mobileTitle}
    >
      <article className="pt-3">
        <h1
          className="text-[1.85rem] font-normal mb-6 flex items-center gap-3"
          style={{ color: 'var(--heading-color)' }}
        >
          {type === 'category' ? (
            <FolderOpen
              className="w-6 h-6 shrink-0"
              style={{ color: 'var(--text-muted-color)' }}
            />
          ) : (
            <Tag
              className="w-6 h-6 shrink-0"
              style={{ color: 'var(--text-muted-color)' }}
            />
          )}
          <span>{entry.name}</span>
          <span
            className="text-[1.15rem] font-light"
            style={{ color: 'var(--text-muted-color)' }}
          >
            {entry.posts.length}
          </span>
        </h1>

        <ul className="space-y-4">
          {entry.posts.map((post) => (
            <li
              key={post.slug}
              className="flex items-baseline justify-between gap-3 md:px-2"
            >
              <Link
                to={post.url}
                className="text-[1.02rem] hover:underline shrink-0 max-w-[75%] sm:max-w-none"
                style={{ color: 'var(--link-color)' }}
              >
                {post.title}
              </Link>
              <span
                className="flex-1 border-b border-dotted mx-1"
                style={{ borderColor: 'var(--dash-color)' }}
                aria-hidden="true"
              />
              <time
                dateTime={post.date}
                className="text-[0.84rem] whitespace-nowrap shrink-0"
                style={{ color: 'var(--text-muted-color)' }}
              >
                {formatDatePtBr(post.date)}
              </time>
            </li>
          ))}
        </ul>
      </article>
    </Layout>
  );
}
