import { load as parseYaml } from 'js-yaml';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import { SITE_CONFIG, withBase } from '../config/site';
import type { TocHeading } from '../types/blog';

// Register GDScript grammar once for Godot Engine devlog snippets
if (!hljs.getLanguage('gdscript')) {
  hljs.registerLanguage('gdscript', (hljsInstance) => ({
    name: 'GDScript',
    aliases: ['gd', 'godot'],
    keywords: {
      keyword:
        'and as assert await break breakpoint class class_name const continue elif else enum extends for func if in is match not or pass preload return self signal static super trait var void while yield',
      literal: 'true false null PI TAU INF NAN OK',
      built_in:
        'bool int float String Vector2 Vector2i Vector3 Vector3i Vector4 Rect2 Transform2D Transform3D Color NodePath StringName RID Object Node Control Array Dictionary PackedByteArray PackedStringArray Image ImageTexture Texture2D Error FileAccess DirAccess SQLite'
    },
    contains: [
      hljsInstance.HASH_COMMENT_MODE,
      { className: 'meta', begin: '@[a-zA-Z_][a-zA-Z0-9_]*' },
      hljsInstance.QUOTE_STRING_MODE,
      hljsInstance.APOS_STRING_MODE,
      hljsInstance.C_NUMBER_MODE,
      {
        className: 'function',
        beginKeywords: 'func',
        end: /[:(]/,
        excludeEnd: true,
        contains: [hljsInstance.UNDERSCORE_TITLE_MODE]
      },
      {
        className: 'class',
        beginKeywords: 'class class_name extends',
        end: /[:\n]/,
        excludeEnd: true,
        contains: [hljsInstance.UNDERSCORE_TITLE_MODE]
      }
    ]
  }));
}

const LANGUAGE_LABELS: Record<string, string> = {
  gdscript: 'GDScript',
  gd: 'GDScript',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  tsx: 'TSX',
  jsx: 'JSX',
  python: 'Python',
  py: 'Python',
  sql: 'SQL',
  bash: 'Shell',
  sh: 'Shell',
  zsh: 'Shell',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  markdown: 'Markdown',
  md: 'Markdown',
  csharp: 'C#',
  cs: 'C#',
  rust: 'Rust',
  rs: 'Rust',
  plaintext: 'Plaintext',
  text: 'Plaintext',
  console: 'Console',
  terminal: 'Terminal'
};

const HLJS_TO_SYNTAX: Record<string, string> = {
  'hljs-comment': 'syn-c',
  'hljs-quote': 'syn-c',
  'hljs-keyword': 'syn-k',
  'hljs-selector-tag': 'syn-k',
  'hljs-literal': 'syn-kc',
  'hljs-number': 'syn-mi',
  'hljs-string': 'syn-s',
  'hljs-doctag': 'syn-s',
  'hljs-regexp': 'syn-s',
  'hljs-title': 'syn-nf',
  'hljs-section': 'syn-nf',
  'hljs-built_in': 'syn-nb',
  'hljs-type': 'syn-kt',
  'hljs-class': 'syn-nc',
  'hljs-attr': 'syn-na',
  'hljs-attribute': 'syn-na',
  'hljs-variable': 'syn-nv',
  'hljs-params': 'syn-nv',
  'hljs-meta': 'syn-cp',
  'hljs-operator': 'syn-o'
};

export function escapeHtml(str = ''): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugifyUrl(value = ''): string {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugifyHeading(value = ''): string {
  return String(value)
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function stripHtml(html = ''): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<a[^>]*class="heading-anchor"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

export function parseFrontMatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: raw };
  }
  const parsed = parseYaml(match[1]);
  const data =
    parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  return { data, content: match[2] };
}

function mapHljsClasses(html: string): string {
  return html.replace(/class="([^"]+)"/g, (_, clsList: string) => {
    const mapped = clsList
      .split(/\s+/)
      .map((cls) => HLJS_TO_SYNTAX[cls] || cls)
      .join(' ');
    return `class="${mapped}"`;
  });
}

function formatLanguageLabel(lang: string): string {
  const key = lang.toLowerCase();
  if (!key) return 'Plaintext';
  if (LANGUAGE_LABELS[key]) return LANGUAGE_LABELS[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

function preprocessMarkdown(markdown: string): string {
  let content = markdown;

  // Clean Markdown YouTube directive: ::youtube[VIDEO_ID]
  content = content.replace(
    /^::youtube\[([a-zA-Z0-9_-]+)\][ \t]*$/gm,
    (_, id: string) =>
      `<div class="embed-video-wrapper"><iframe loading="lazy" src="https://www.youtube.com/embed/${escapeHtml(
        id
      )}" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
  );

  // Clean Markdown local video directive: ::video[/assets/...]
  content = content.replace(
    /^::video\[([^\]]+)\][ \t]*$/gm,
    (_, rawSrc: string) => {
      const src = withBase(rawSrc.trim());
      return `<div class="embed-video-wrapper embed-video-local"><video controls playsinline preload="metadata" src="${escapeHtml(
        src
      )}"></video></div>`;
    }
  );

  // Support optional image attribute lists such as ![alt](/assets/img/...){: width="500" }
  content = content.replace(
    /!\[([^\]]*)\]\(([^)]+)\)\{:\s*([^}]+)\}/g,
    (_, alt: string, rawSrc: string, attrs: string) => {
      const widthMatch = attrs.match(/\b(?:width|w)=["']?(\d+)["']?/);
      const heightMatch = attrs.match(/\b(?:height|h)=["']?(\d+)["']?/);
      const src = withBase(rawSrc.trim());
      const parts = [
        `src="${escapeHtml(src)}"`,
        `alt="${escapeHtml(alt)}"`,
        'loading="lazy"'
      ];
      if (widthMatch) parts.push(`width="${widthMatch[1]}"`);
      if (heightMatch) parts.push(`height="${heightMatch[1]}"`);
      return `<a href="${escapeHtml(src)}" class="img-link" data-lightbox-src="${escapeHtml(
        src
      )}" data-lightbox-alt="${escapeHtml(alt)}"><img ${parts.join(' ')} /></a>`;
    }
  );

  return content;
}

export function renderMarkdown(rawMarkdown: string): {
  html: string;
  headings: TocHeading[];
} {
  const headings: TocHeading[] = [];
  const headingCounts = new Map<string, number>();
  const siteOrigin = SITE_CONFIG.url.replace(/\/$/, '');

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inlineHtml = this.parser.parseInline(tokens);
        const plain = stripHtml(inlineHtml);
        let id = slugifyHeading(plain) || `secao-${depth}`;
        const count = headingCounts.get(id) || 0;
        headingCounts.set(id, count + 1);
        if (count > 0) id = `${id}-${count}`;

        if (depth >= 2 && depth <= 4) {
          headings.push({ id, text: plain, level: depth });
        }

        if (depth >= 2 && depth <= 5) {
          return `<h${depth} id="${escapeHtml(id)}"><span>${inlineHtml}</span><a href="#${escapeHtml(
            id
          )}" class="heading-anchor" aria-label="Link para ${escapeHtml(plain)}">#</a></h${depth}>\n`;
        }
        return `<h${depth} id="${escapeHtml(id)}">${inlineHtml}</h${depth}>\n`;
      },

      code({ text, lang }) {
        const rawLang = (lang || 'plaintext').trim().split(/\s+/)[0].toLowerCase();
        const label = formatLanguageLabel(rawLang);
        const highlighted =
          rawLang && rawLang !== 'plaintext' && hljs.getLanguage(rawLang)
            ? mapHljsClasses(
                hljs.highlight(text, { language: rawLang, ignoreIllegals: true }).value
              )
            : escapeHtml(text);

        const lines = text.split('\n');
        const lineCount =
          lines.length > 1 && lines[lines.length - 1] === ''
            ? lines.length - 1
            : lines.length;
        const hideLineNumbers =
          rawLang === 'plaintext' || rawLang === 'console' || rawLang === 'terminal';
        const gutterHtml = hideLineNumbers
          ? ''
          : `<td class="rouge-gutter"><pre>${Array.from(
              { length: lineCount },
              (_, i) => i + 1
            ).join('\n')}</pre></td>`;

        return `<div class="code-block-wrapper" data-lang="${escapeHtml(
          rawLang
        )}"><div class="code-header"><div class="code-header-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="code-header-lang">${escapeHtml(
          label
        )}</span><button type="button" class="code-copy-btn" data-copy-code="true" aria-label="Copiar código"><span class="copy-label">Copiar</span></button></div><div class="code-scroll"><table class="rouge-table"><tbody><tr>${gutterHtml}<td class="rouge-code"><pre>${highlighted}</pre></td></tr></tbody></table></div></div>\n`;
      },

      codespan({ text }) {
        return `<code class="inline-code">${escapeHtml(text)}</code>`;
      },

      table(token) {
        const headers = token.header
          .map((cell, i) => {
            const align = token.align[i] ? ` style="text-align:${token.align[i]}"` : '';
            return `<th${align}>${this.parser.parseInline(cell.tokens)}</th>`;
          })
          .join('');
        const rows = token.rows
          .map((row) => {
            const cols = row
              .map((cell, i) => {
                const align = token.align[i]
                  ? ` style="text-align:${token.align[i]}"`
                  : '';
                return `<td${align}>${this.parser.parseInline(cell.tokens)}</td>`;
              })
              .join('');
            return `<tr>${cols}</tr>`;
          })
          .join('');
        return `<div class="table-wrapper"><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },

      image({ href, title, text }) {
        const resolved = withBase(href || '');
        const safeSrc = escapeHtml(resolved);
        const safeAlt = escapeHtml(text || '');
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<a href="${safeSrc}" class="img-link" data-lightbox-src="${safeSrc}" data-lightbox-alt="${safeAlt}"><img src="${safeSrc}" alt="${safeAlt}"${titleAttr} loading="lazy" /></a>`;
      },

      link({ href, title, tokens }) {
        let target = href || '#';
        let isInternal = false;

        if (target.startsWith(siteOrigin)) {
          target = target.slice(siteOrigin.length) || '/';
          isInternal = true;
        } else if (target.startsWith('/')) {
          isInternal = true;
        }

        // Normalize internal post/category/tag paths with trailing slash for SEO consistency
        if (isInternal && !target.includes('#') && !/\.[a-z0-9]+$/i.test(target)) {
          target = target.endsWith('/') ? target : `${target}/`;
        }

        const label = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';

        if (isInternal) {
          return `<a href="${escapeHtml(withBase(target))}" data-internal-route="${escapeHtml(
            target
          )}"${titleAttr}>${label}</a>`;
        }

        const isExternal = /^https?:\/\//i.test(target);
        const extAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(target)}"${titleAttr}${extAttrs}>${label}</a>`;
      }
    }
  });

  const html = marked.parse(preprocessMarkdown(rawMarkdown)) as string;
  return { html, headings };
}
