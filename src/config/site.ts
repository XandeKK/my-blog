export interface ContactLink {
  type: 'github' | 'email' | 'linkedin' | 'rss';
  label: string;
  href: string;
  external: boolean;
}

export interface SharePlatform {
  type: 'Twitter' | 'Facebook' | 'Linkedin' | 'Reddit';
  label: string;
  buildUrl: (title: string, url: string) => string;
}

export const SITE_CONFIG = {
  title: 'Blog de Xandekk',
  tagline: 'Meu diário de programação.',
  description:
    'Meu diário de programação — devlogs, Godot Engine, TypeBubbleX, bancos de dados, arquitetura e automação por Alexandre dos Santos Alves.',
  lang: 'pt-BR',
  ogLocale: 'pt_BR',
  timezone: 'America/Maceio',
  url: 'https://xandekk.com',
  avatar: '/assets/aistudio/Gemini_Generated_Image_27c9845dbef4b440_6032a587.jpeg',
  paginate: 10,
  toc: true,
  author: {
    name: 'Alexandre dos Santos Alves',
    email: 'alexandre.dosa@gmail.com',
    github: 'xandekk',
    url: 'https://github.com/xandekk'
  },
  giscus: {
    enabled: true,
    repo: 'xandekk/my-blog',
    repoId: 'R_kgDOQ_rbkA',
    category: 'Announcements',
    categoryId: 'DIC_kwDOQ_rbkM4C1bN-',
    mapping: 'pathname',
    strict: '1',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'bottom',
    lang: 'pt'
  },
  license: {
    name: 'CC BY 4.0',
    url: 'https://creativecommons.org/licenses/by/4.0/',
    brief: 'Alguns direitos reservados.',
    verbose:
      'Exceto onde indicado de outra forma, as postagens do blog neste site são licenciadas sob a Creative Commons Attribution 4.0 International (CC BY 4.0) License pelo autor.'
  },
  contacts: [
    {
      type: 'github',
      label: 'GitHub',
      href: 'https://github.com/xandekk',
      external: true
    },
    {
      type: 'email',
      label: 'E-mail',
      href: 'mailto:alexandre.dosa@gmail.com',
      external: false
    },
    {
      type: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/alexandre-dos-santos-alves-707921206',
      external: true
    },
    {
      type: 'rss',
      label: 'Feed Atom',
      href: '/feed.xml',
      external: false
    }
  ] as ContactLink[],
  sharePlatforms: [
    {
      type: 'Twitter',
      label: 'X / Twitter',
      buildUrl: (title: string, url: string) =>
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`
    },
    {
      type: 'Facebook',
      label: 'Facebook',
      buildUrl: (title: string, url: string) =>
        `https://www.facebook.com/sharer/sharer.php?title=${encodeURIComponent(title)}&u=${encodeURIComponent(url)}`
    },
    {
      type: 'Linkedin',
      label: 'LinkedIn',
      buildUrl: (_title: string, url: string) =>
        `https://www.linkedin.com/feed/?shareActive=true&shareUrl=${encodeURIComponent(url)}`
    },
    {
      type: 'Reddit',
      label: 'Reddit',
      buildUrl: (title: string, url: string) =>
        `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`
    }
  ] as SharePlatform[],
  navItems: [
    { key: 'home', label: 'HOME', title: 'Home', to: '/' },
    { key: 'categories', label: 'CATEGORIAS', title: 'Categorias', to: '/categories/' },
    { key: 'tags', label: 'TAGS', title: 'Tags', to: '/tags/' },
    { key: 'archives', label: 'ARQUIVOS', title: 'Arquivos', to: '/archives/' },
    { key: 'about', label: 'SOBRE', title: 'Sobre', to: '/about/' }
  ],
  locale: {
    searchHint: 'Buscar',
    searchCancel: 'Cancelar',
    searchNoResults: 'Oops! Nenhum resultado encontrado.',
    recentlyUpdated: 'Atualizados recentemente',
    trendingTags: 'Trending Tags',
    toc: 'Conteúdo',
    postedOn: 'Postado em',
    updatedOn: 'Atualizado',
    writtenBy: 'Por',
    words: 'palavras',
    readUnit: 'min',
    readPrompt: 'de leitura',
    relatedPosts: 'Leia também',
    share: 'Compartilhar',
    previous: 'Anterior',
    next: 'Próximo',
    copyCodeSucceed: 'Copiado!',
    copyLinkTitle: 'Copie o link',
    copyLinkSucceed: 'Link copiado com sucesso!',
    pinned: 'Fixado',
    categoriesMeasure: 'categorias',
    postsMeasure: 'posts',
    notFoundStatement: 'Desculpe, a página não foi encontrada.'
  }
} as const;

export const AUTHORS: Record<string, { name: string; url?: string }> = {
  xandekk: {
    name: SITE_CONFIG.author.name,
    url: SITE_CONFIG.author.url
  },
  cotes: {
    name: 'Cotes Chung',
    url: 'https://github.com/cotes2020/'
  }
};

export function getBasePath(): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  if (!base || base === '/') return '/';
  const withStart = base.startsWith('/') ? base : `/${base}`;
  return withStart.endsWith('/') ? withStart : `${withStart}/`;
}

export function withBase(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^(https?:|mailto:|data:|#)/i.test(assetPath)) return assetPath;
  const base = getBasePath();
  const clean = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${base}${clean}`;
}

export function toAbsoluteUrl(routePath: string): string {
  const origin = SITE_CONFIG.url.replace(/\/$/, '');
  const clean = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${origin}${clean}`;
}
