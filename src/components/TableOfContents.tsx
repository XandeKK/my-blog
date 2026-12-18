import { useEffect, useState } from 'react';
import { ChevronRight, List, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TocHeading } from '../types/blog';

export function useActiveHeading(headings: TocHeading[]): string {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id || '');

  useEffect(() => {
    if (typeof window === 'undefined' || headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-64px 0px -70% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return activeId;
}

export function DesktopToc({ headings }: { headings: TocHeading[] }) {
  const activeId = useActiveHeading(headings);

  if (headings.length === 0) return null;

  return (
    <section
      aria-label="Sumário"
      className="sticky top-16 mt-8 border-l pl-4 max-h-[calc(100vh-6rem)] overflow-y-auto"
      style={{ borderColor: 'var(--main-border-color)' }}
    >
      <h2 className="panel-heading mb-3">{SITE_CONFIG.locale.toc}</h2>
      <nav aria-label="Conteúdo do artigo">
        <ul className="space-y-1.5 text-[0.87rem] leading-snug">
          {headings.map((h) => {
            const isActive = h.id === activeId;
            const indentClass =
              h.level === 2 ? 'pl-0' : h.level === 3 ? 'pl-3' : 'pl-6';
            return (
              <li key={h.id} className={indentClass}>
                <a
                  href={`#${h.id}`}
                  className="block py-0.5 transition-colors hover:opacity-100"
                  style={{
                    color: isActive
                      ? 'var(--toc-highlight)'
                      : 'var(--text-muted-color)',
                    fontWeight: isActive ? 600 : 400
                  }}
                >
                  {h.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}

export function MobileToc({
  title,
  headings
}: {
  title: string;
  headings: TocHeading[];
}) {
  const [open, setOpen] = useState(false);
  const activeId = useActiveHeading(headings);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (headings.length === 0) return null;

  return (
    <div className="xl:hidden my-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[0.86rem] font-medium cursor-pointer transition-colors"
        style={{
          borderColor: 'var(--btn-border-color)',
          backgroundColor: 'var(--button-bg)',
          color: 'var(--text-muted-color)'
        }}
      >
        <List className="w-4 h-4" />
        <span>{SITE_CONFIG.locale.toc}</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'var(--mask-bg)' }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={SITE_CONFIG.locale.toc}
        >
          <div
            className="w-full max-w-md max-h-[75vh] flex flex-col rounded-xl border shadow-xl overflow-hidden"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--toc-popup-border-color)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: 'var(--main-border-color)' }}
            >
              <span
                className="font-semibold text-[0.95rem] truncate pr-2"
                style={{ color: 'var(--heading-color)' }}
              >
                {title}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar sumário"
                className="p-1 rounded-md cursor-pointer"
                style={{ color: 'var(--text-muted-color)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="p-4 overflow-y-auto">
              <ul className="space-y-2 text-[0.92rem]">
                {headings.map((h) => {
                  const indentClass =
                    h.level === 2 ? 'pl-0' : h.level === 3 ? 'pl-4' : 'pl-8';
                  const isActive = h.id === activeId;
                  return (
                    <li key={h.id} className={indentClass}>
                      <a
                        href={`#${h.id}`}
                        onClick={() => setOpen(false)}
                        className="block py-0.5"
                        style={{
                          color: isActive
                            ? 'var(--toc-highlight)'
                            : 'var(--text-color)',
                          fontWeight: isActive ? 600 : 400
                        }}
                      >
                        {h.text}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
