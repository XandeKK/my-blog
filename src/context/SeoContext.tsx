import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { SITE_CONFIG } from '../config/site';
import type { SeoMeta } from '../types/blog';

export interface SeoCollector {
  current: SeoMeta | null;
}

const SeoCollectorContext = createContext<SeoCollector | null>(null);

export function SeoProvider({
  collector,
  children
}: {
  collector?: SeoCollector;
  children: ReactNode;
}) {
  return (
    <SeoCollectorContext.Provider value={collector || null}>
      {children}
    </SeoCollectorContext.Provider>
  );
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${key}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function usePageSeo(meta: SeoMeta) {
  const collector = useContext(SeoCollectorContext);

  // Capture synchronously during SSR / prerendering
  if (collector) {
    collector.current = meta;
  }

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertCanonical(meta.canonical);

    upsertMeta('property', 'og:type', meta.ogType);
    upsertMeta('property', 'og:site_name', SITE_CONFIG.title);
    upsertMeta('property', 'og:locale', SITE_CONFIG.ogLocale);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', meta.canonical);
    if (meta.ogImage) {
      upsertMeta('property', 'og:image', meta.ogImage);
      upsertMeta('property', 'og:image:secure_url', meta.ogImage);
      upsertMeta('name', 'image', meta.ogImage);
      if (meta.ogImageAlt) {
        upsertMeta('property', 'og:image:alt', meta.ogImageAlt);
      } else {
        document.head.querySelector('meta[property="og:image:alt"]')?.remove();
      }
    } else {
      document.head.querySelector('meta[property="og:image"]')?.remove();
      document.head.querySelector('meta[property="og:image:secure_url"]')?.remove();
      document.head.querySelector('meta[name="image"]')?.remove();
      document.head.querySelector('meta[property="og:image:alt"]')?.remove();
    }

    upsertMeta(
      'name',
      'twitter:card',
      meta.ogImage && meta.ogType === 'article' ? 'summary_large_image' : 'summary'
    );
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    if (meta.ogImage) {
      upsertMeta('name', 'twitter:image', meta.ogImage);
    } else {
      document.head.querySelector('meta[name="twitter:image"]')?.remove();
    }

    if (meta.noindex) {
      upsertMeta('name', 'robots', 'noindex, follow');
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
    }

    // Refresh article-specific OG tags
    document.head
      .querySelectorAll('meta[property^="article:"]')
      .forEach((node) => node.remove());

    if (meta.publishedTime) {
      upsertMeta('property', 'article:published_time', meta.publishedTime);
    }
    if (meta.modifiedTime) {
      upsertMeta('property', 'article:modified_time', meta.modifiedTime);
    }
    if (meta.author) {
      upsertMeta('property', 'article:author', meta.author);
    }
    if (meta.tags) {
      for (const tag of meta.tags) {
        const tagMeta = document.createElement('meta');
        tagMeta.setAttribute('property', 'article:tag');
        tagMeta.setAttribute('content', tag);
        document.head.appendChild(tagMeta);
      }
    }

    // Refresh JSON-LD structured data scripts
    document.head
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((node) => node.remove());

    for (const schema of meta.jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [meta]);
}
