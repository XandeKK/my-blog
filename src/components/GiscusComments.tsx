import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/site';
import { useTheme } from '../context/ThemeContext';

interface GiscusCommentsProps {
  termKey: string;
}

export function GiscusComments({ termKey }: GiscusCommentsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mode } = useTheme();
  const initialThemeRef = useRef(mode === 'dark' ? 'dark_dimmed' : 'light');

  // Mount Giscus script per article route
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !SITE_CONFIG.giscus.enabled) return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', SITE_CONFIG.giscus.repo);
    script.setAttribute('data-repo-id', SITE_CONFIG.giscus.repoId);
    script.setAttribute('data-category', SITE_CONFIG.giscus.category);
    script.setAttribute('data-category-id', SITE_CONFIG.giscus.categoryId);
    script.setAttribute('data-mapping', SITE_CONFIG.giscus.mapping);
    script.setAttribute('data-strict', SITE_CONFIG.giscus.strict);
    script.setAttribute(
      'data-reactions-enabled',
      SITE_CONFIG.giscus.reactionsEnabled
    );
    script.setAttribute('data-emit-metadata', SITE_CONFIG.giscus.emitMetadata);
    script.setAttribute(
      'data-input-position',
      SITE_CONFIG.giscus.inputPosition
    );
    script.setAttribute('data-theme', initialThemeRef.current);
    script.setAttribute('data-lang', SITE_CONFIG.giscus.lang);
    script.setAttribute('data-loading', 'lazy');

    container.appendChild(script);
  }, [termKey]);

  // Synchronize light/dark theme dynamically with active Giscus iframe
  useEffect(() => {
    const giscusTheme = mode === 'dark' ? 'dark_dimmed' : 'light';
    initialThemeRef.current = giscusTheme;
    const iframe = document.querySelector<HTMLIFrameElement>(
      'iframe.giscus-frame'
    );
    if (iframe?.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: giscusTheme } } },
        'https://giscus.app'
      );
    }
  }, [mode]);

  if (!SITE_CONFIG.giscus.enabled) return null;

  return (
    <section
      aria-label="Comentários"
      className="mt-10 pt-6 border-t"
      style={{ borderColor: 'var(--main-border-color)' }}
    >
      <div ref={containerRef} className="giscus" />
    </section>
  );
}
