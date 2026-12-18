import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Menu, Search, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface TopbarProps {
  breadcrumbs: BreadcrumbItem[];
  mobileTitle: string;
  searchQuery: string;
  searchActive: boolean;
  onSearchQueryChange: (value: string) => void;
  onSearchOpen: () => void;
  onSearchClose: () => void;
  onOpenSidebar: () => void;
}

export function Topbar({
  breadcrumbs,
  mobileTitle,
  searchQuery,
  searchActive,
  onSearchQueryChange,
  onSearchOpen,
  onSearchClose,
  onOpenSidebar
}: TopbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchActive) {
      inputRef.current?.focus();
    }
  }, [searchActive]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (searchActive || searchQuery)) {
        onSearchClose();
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchActive, searchQuery, onSearchClose]);

  return (
    <header
      aria-label="Barra superior"
      className="sticky top-0 z-20 h-14 flex items-center backdrop-blur-md"
      style={{ backgroundColor: 'var(--topbar-bg)' }}
    >
      <div className="w-full flex items-center justify-between gap-3 px-4 md:px-6">
        {/* Desktop Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="hidden lg:flex items-center gap-1 text-[0.94rem] min-w-0 truncate"
          style={{ color: 'var(--text-muted-color)' }}
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.label}-${idx}`} className="flex items-center gap-1 min-w-0">
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                )}
                {crumb.to && !isLast ? (
                  <Link
                    to={crumb.to}
                    className="hover:underline shrink-0"
                    style={{ color: 'var(--text-muted-color)' }}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className="truncate"
                    style={{
                      color: isLast
                        ? 'var(--topbar-text-color)'
                        : 'var(--text-muted-color)'
                    }}
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>

        {/* Mobile Header (hidden when mobile search is active) */}
        {!searchActive && (
          <>
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Abrir menu lateral"
              className="lg:hidden p-1.5 -ml-1.5 rounded-md cursor-pointer"
              style={{ color: 'var(--topbar-text-color)' }}
            >
              <Menu className="w-5 h-5" />
            </button>

            <div
              className="lg:hidden font-semibold text-[1.05rem] truncate"
              style={{ color: 'var(--topbar-text-color)' }}
            >
              {mobileTitle}
            </div>

            <button
              type="button"
              onClick={onSearchOpen}
              aria-label="Abrir busca"
              className="lg:hidden p-1.5 -mr-1.5 rounded-md cursor-pointer"
              style={{ color: 'var(--topbar-text-color)' }}
            >
              <Search className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Search Input (Always visible on desktop; full-width on mobile when active) */}
        <div
          className={`${
            searchActive ? 'flex flex-1' : 'hidden lg:flex'
          } items-center gap-2 lg:w-[230px] xl:w-[260px] shrink-0`}
        >
          <div
            className="flex items-center flex-1 h-9 px-3 rounded-full border transition-colors"
            style={{
              borderColor: searchActive
                ? 'var(--input-focus-border-color)'
                : 'var(--search-border-color)',
              backgroundColor: 'var(--main-bg)'
            }}
          >
            <Search
              className="w-4 h-4 shrink-0 mr-2"
              style={{ color: 'var(--search-icon-color)' }}
            />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onFocus={onSearchOpen}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              aria-label="Buscar artigos"
              placeholder={`${SITE_CONFIG.locale.searchHint}...`}
              autoComplete="off"
              className="w-full bg-transparent text-[0.9rem] outline-none"
              style={{ color: 'var(--text-color)' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label="Limpar busca"
                className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--text-muted-color)' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchActive && (
            <button
              type="button"
              onClick={onSearchClose}
              className="text-[0.9rem] font-medium px-1.5 shrink-0 cursor-pointer"
              style={{ color: 'var(--link-color)' }}
            >
              {SITE_CONFIG.locale.searchCancel}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
