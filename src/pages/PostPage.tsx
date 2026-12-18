import { useCallback, useMemo, useState, type MouseEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  FolderOpen,
  Link2,
  Tag
} from 'lucide-react';
import {
  FacebookIcon,
  LinkedinIcon,
  RedditIcon,
  XTwitterIcon
} from '../components/BrandIcons';
import { GiscusComments } from '../components/GiscusComments';
import { Layout } from '../components/Layout';
import { Lightbox, type LightboxImage } from '../components/Lightbox';
import { MobileToc } from '../components/TableOfContents';
import { SITE_CONFIG, toAbsoluteUrl, withBase } from '../config/site';
import { usePageSeo } from '../context/SeoContext';
import {
  formatDatePtBr,
  getAdjacentPosts,
  getPostBySlug,
  getRelatedPosts
} from '../lib/content';
import { slugifyUrl } from '../lib/markdown';
import { buildPostSeo } from '../lib/seo';
import { NotFoundPage } from './NotFoundPage';

export function PostPage() {
  const { slug = '' } = useParams();
  const post = getPostBySlug(slug);

  if (!post) {
    return <NotFoundPage />;
  }

  return <PostArticleView key={post.slug} slug={post.slug} />;
}

function PostArticleView({ slug }: { slug: string }) {
  const post = getPostBySlug(slug)!;
  const navigate = useNavigate();
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const seo = useMemo(() => buildPostSeo(post), [post]);
  usePageSeo(seo);

  const relatedPosts = useMemo(() => getRelatedPosts(post, 3), [post]);
  const { previous, next } = useMemo(
    () => getAdjacentPosts(post.slug),
    [post.slug]
  );

  const handleContentClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Copy code button
      const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code="true"]');
      if (copyBtn) {
        const wrapper = copyBtn.closest('.code-block-wrapper');
        const codeEl = wrapper?.querySelector<HTMLElement>('.rouge-code pre');
        if (codeEl && navigator.clipboard) {
          navigator.clipboard.writeText(codeEl.textContent || '').then(() => {
            const label = copyBtn.querySelector('.copy-label');
            copyBtn.setAttribute('data-copied', 'true');
            if (label) label.textContent = SITE_CONFIG.locale.copyCodeSucceed;
            window.setTimeout(() => {
              copyBtn.removeAttribute('data-copied');
              if (label) label.textContent = 'Copiar';
            }, 2000);
          });
        }
        return;
      }

      // 2. Image lightbox trigger
      const imgLink = target.closest<HTMLAnchorElement>('a[data-lightbox-src]');
      if (imgLink) {
        e.preventDefault();
        const src = imgLink.getAttribute('data-lightbox-src') || '';
        const alt = imgLink.getAttribute('data-lightbox-alt') || undefined;
        if (src) setLightboxImage({ src, alt });
        return;
      }

      // 3. Internal SPA link interception
      const internalLink = target.closest<HTMLAnchorElement>('a[data-internal-route]');
      if (
        internalLink &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.shiftKey &&
        !e.altKey &&
        e.button === 0
      ) {
        const route = internalLink.getAttribute('data-internal-route');
        if (route) {
          e.preventDefault();
          navigate(route);
        }
      }
    },
    [navigate]
  );

  const handleCopyPostUrl = () => {
    const url =
      typeof window !== 'undefined'
        ? window.location.href
        : toAbsoluteUrl(post.url);
    navigator.clipboard?.writeText(url).then(() => {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  const shareTitle = `${post.title} - ${SITE_CONFIG.title}`;
  const shareUrl = toAbsoluteUrl(post.url);

  return (
    <Layout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: post.title }]}
      mobileTitle="Post"
      tocHeadings={post.toc ? post.headings : undefined}
    >
      <article className="pt-3">
        <header className="mb-6">
          <h1
            className="text-[1.85rem] md:text-[2rem] font-normal leading-tight mb-3"
            style={{ color: 'var(--heading-color)' }}
          >
            {post.title}
          </h1>

          {post.description && (
            <p
              className="text-[1.08rem] font-light mb-4 leading-relaxed"
              style={{ color: 'var(--text-muted-color)' }}
            >
              {post.description}
            </p>
          )}

          <div
            className="text-[0.86rem] space-y-2"
            style={{ color: 'var(--text-muted-color)' }}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                {SITE_CONFIG.locale.postedOn}{' '}
                <time dateTime={post.date} className="font-medium">
                  {formatDatePtBr(post.date)}
                </time>
              </span>

              {post.lastModifiedAt && post.lastModifiedAt !== post.date && (
                <span>
                  {SITE_CONFIG.locale.updatedOn}{' '}
                  <time dateTime={post.lastModifiedAt} className="font-medium">
                    {formatDatePtBr(post.lastModifiedAt)}
                  </time>
                </span>
              )}
            </div>

            {post.image?.path && (
              <figure className="my-5">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: withBase(post.image!.path),
                      alt: post.image!.alt || post.title
                    })
                  }
                  className="block w-full rounded-xl overflow-hidden cursor-zoom-in border-0 p-0 bg-transparent shadow-sm"
                  style={{
                    background: post.image.noBg ? 'transparent' : 'var(--img-bg)'
                  }}
                >
                  <img
                    src={withBase(post.image.path)}
                    alt={post.image.alt || post.title}
                    className="w-full max-h-[440px] object-cover"
                  />
                </button>
                {post.image.alt && (
                  <figcaption className="text-center text-[0.84rem] pt-2">
                    {post.image.alt}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>
                {SITE_CONFIG.locale.writtenBy}{' '}
                <em className="not-italic font-semibold">
                  {post.authorUrl ? (
                    <a
                      href={post.authorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                      style={{ color: 'var(--text-muted-highlight-color)' }}
                    >
                      {post.author}
                    </a>
                  ) : (
                    post.author
                  )}
                </em>
              </span>

              <span
                title={`${post.wordCount} ${SITE_CONFIG.locale.words}`}
              >
                <em className="not-italic font-semibold">
                  {post.readingTimeMinutes} {SITE_CONFIG.locale.readUnit}
                </em>{' '}
                {SITE_CONFIG.locale.readPrompt}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Table of Contents */}
        {post.toc && <MobileToc title={post.title} headings={post.headings} />}

        {/* Rendered Markdown Article Body */}
        <div
          className="post-content mt-6"
          onClick={handleContentClick}
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        {/* Post Tail: Categories, Tags, License & Sharing */}
        <div
          className="mt-12 pt-5 border-t space-y-3 text-[0.88rem]"
          style={{
            borderColor: 'var(--main-border-color)',
            color: 'var(--text-muted-color)'
          }}
        >
          {post.categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <FolderOpen className="w-4 h-4 mr-1 shrink-0" />
              {post.categories.map((cat, idx) => (
                <span key={cat}>
                  <Link
                    to={`/categories/${slugifyUrl(cat)}/`}
                    className="hover:underline"
                    style={{ color: 'var(--link-color)' }}
                  >
                    {cat}
                  </Link>
                  {idx < post.categories.length - 1 ? ', ' : ''}
                </span>
              ))}
            </div>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag className="w-4 h-4 mr-1 shrink-0" />
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/tags/${slugifyUrl(tag)}/`}
                  className="px-2.5 py-0.5 rounded-md border text-[0.82rem] transition-colors"
                  style={{
                    borderColor: 'var(--tag-border)',
                    backgroundColor: 'var(--search-tag-bg)',
                    color: 'var(--text-muted-color)'
                  }}
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          <div className="pt-6 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-[0.84rem]">
              Esta postagem está licenciada sob{' '}
              <a
                href={SITE_CONFIG.license.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: 'var(--link-color)' }}
              >
                {SITE_CONFIG.license.name}
              </a>{' '}
              pelo autor.
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[0.84rem]">{SITE_CONFIG.locale.share}</span>
              {SITE_CONFIG.sharePlatforms.map((platform) => (
                <a
                  key={platform.type}
                  href={platform.buildUrl(shareTitle, shareUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={platform.label}
                  title={platform.label}
                  className="p-1.5 rounded-md transition-colors hover:opacity-80"
                  style={{ color: 'var(--btn-share-color)' }}
                >
                  {platform.type === 'Twitter' && (
                    <XTwitterIcon className="w-4 h-4" />
                  )}
                  {platform.type === 'Facebook' && (
                    <FacebookIcon className="w-4 h-4" />
                  )}
                  {platform.type === 'Linkedin' && (
                    <LinkedinIcon className="w-4 h-4" />
                  )}
                  {platform.type === 'Reddit' && (
                    <RedditIcon className="w-4 h-4" />
                  )}
                </a>
              ))}

              <button
                type="button"
                onClick={handleCopyPostUrl}
                aria-label={SITE_CONFIG.locale.copyLinkTitle}
                title={
                  linkCopied
                    ? SITE_CONFIG.locale.copyLinkSucceed
                    : SITE_CONFIG.locale.copyLinkTitle
                }
                className="inline-flex items-center gap-1 p-1.5 rounded-md cursor-pointer transition-colors"
                style={{
                  color: linkCopied
                    ? 'var(--clipboard-checked-color)'
                    : 'var(--btn-share-color)'
                }}
              >
                {linkCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span className="text-xs font-medium">
                      {SITE_CONFIG.locale.copyCodeSucceed}
                    </span>
                  </>
                ) : (
                  <Link2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <aside
          aria-labelledby="related-label"
          className="mt-10 pt-6 border-t"
          style={{ borderColor: 'var(--main-border-color)' }}
        >
          <h3
            id="related-label"
            className="text-[1.15rem] font-semibold mb-4"
            style={{ color: 'var(--heading-color)' }}
          >
            {SITE_CONFIG.locale.relatedPosts}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.slug}
                to={rel.url}
                className="chirpy-card rounded-xl p-4 flex flex-col justify-between"
              >
                <div>
                  <time
                    dateTime={rel.date}
                    className="text-[0.8rem]"
                    style={{ color: 'var(--text-muted-color)' }}
                  >
                    {formatDatePtBr(rel.date)}
                  </time>
                  <h4
                    className="text-[1.02rem] font-semibold my-1.5 leading-snug"
                    style={{ color: 'var(--heading-color)' }}
                  >
                    {rel.title}
                  </h4>
                </div>
                <p
                  className="text-[0.85rem] line-clamp-2 mt-1"
                  style={{ color: 'var(--text-muted-color)' }}
                >
                  {rel.summary}
                </p>
              </Link>
            ))}
          </div>
        </aside>
      )}

      {/* Previous / Next Navigation */}
      <nav
        aria-label="Navegação entre artigos"
        className="mt-8 pt-6 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ borderColor: 'var(--main-border-color)' }}
      >
        {previous ? (
          <Link
            to={previous.url}
            className="rounded-xl border p-4 transition-colors hover:border-[var(--link-color)]"
            style={{ borderColor: 'var(--btn-border-color)' }}
          >
            <span
              className="block text-[0.78rem] uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted-color)' }}
            >
              ← {SITE_CONFIG.locale.previous}
            </span>
            <span
              className="block text-[0.95rem] font-medium leading-snug"
              style={{ color: 'var(--link-color)' }}
            >
              {previous.title}
            </span>
          </Link>
        ) : (
          <div
            className="rounded-xl border p-4 opacity-40"
            style={{ borderColor: 'var(--btn-border-color)' }}
          >
            <span
              className="block text-[0.78rem] uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted-color)' }}
            >
              ← {SITE_CONFIG.locale.previous}
            </span>
            <span>-</span>
          </div>
        )}

        {next ? (
          <Link
            to={next.url}
            className="rounded-xl border p-4 text-right transition-colors hover:border-[var(--link-color)]"
            style={{ borderColor: 'var(--btn-border-color)' }}
          >
            <span
              className="block text-[0.78rem] uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted-color)' }}
            >
              {SITE_CONFIG.locale.next} →
            </span>
            <span
              className="block text-[0.95rem] font-medium leading-snug"
              style={{ color: 'var(--link-color)' }}
            >
              {next.title}
            </span>
          </Link>
        ) : (
          <div
            className="rounded-xl border p-4 text-right opacity-40"
            style={{ borderColor: 'var(--btn-border-color)' }}
          >
            <span
              className="block text-[0.78rem] uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted-color)' }}
            >
              {SITE_CONFIG.locale.next} →
            </span>
            <span>-</span>
          </div>
        )}
      </nav>

      {/* Giscus Comments */}
      {post.comments && <GiscusComments termKey={post.url} />}

      {/* Image Zoom Lightbox */}
      <Lightbox
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </Layout>
  );
}
