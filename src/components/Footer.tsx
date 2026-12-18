import { SITE_CONFIG } from '../config/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="Informações do site"
      className="mt-14 pt-6 pb-8 border-t flex flex-col gap-2 text-[0.83rem] lg:flex-row lg:items-center lg:justify-between"
      style={{
        borderColor: 'var(--main-border-color)',
        color: 'var(--text-muted-color)'
      }}
    >
      <p>
        © <time>{year}</time>{' '}
        <a
          href={SITE_CONFIG.author.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium hover:underline"
          style={{ color: 'var(--text-muted-highlight-color)' }}
        >
          {SITE_CONFIG.author.name}
        </a>
        .{' '}
        <span title={SITE_CONFIG.license.verbose}>
          {SITE_CONFIG.license.brief}
        </span>
      </p>

      <p>
        Feito com{' '}
        <a
          href="https://react.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
          style={{ color: 'var(--text-muted-highlight-color)' }}
        >
          React + Vite
        </a>{' '}
        inspirado no tema{' '}
        <a
          href="https://github.com/cotes2020/jekyll-theme-chirpy"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
          style={{ color: 'var(--text-muted-highlight-color)' }}
        >
          Chirpy
        </a>
      </p>
    </footer>
  );
}
