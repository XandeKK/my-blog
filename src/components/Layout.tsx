import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { TocHeading } from '../types/blog';
import { BackToTop } from './BackToTop';
import { Footer } from './Footer';
import { RightPanel } from './RightPanel';
import { SearchResults } from './SearchResults';
import { Sidebar } from './Sidebar';
import { Topbar, type BreadcrumbItem } from './Topbar';

interface LayoutProps {
  breadcrumbs: BreadcrumbItem[];
  mobileTitle: string;
  tocHeadings?: TocHeading[];
  children: ReactNode;
}

export function Layout({
  breadcrumbs,
  mobileTitle,
  tocHeadings,
  children
}: LayoutProps) {
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Close overlays and scroll to top on route navigation
  useEffect(() => {
    setMobileSidebarOpen(false);
    setSearchActive(false);
    setSearchQuery('');
    if (!location.hash) {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSidebarOpen]);

  const showSearchOverlay = searchActive || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--main-bg)' }}>
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ backgroundColor: 'var(--mask-bg)' }}
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Column Container */}
      <div className="flex-1 min-w-0 lg:pl-[260px] flex flex-col">
        <div className="w-full max-w-[1250px] mx-auto flex-1 flex flex-col px-2 sm:px-4 md:px-6 xl:px-10">
          <Topbar
            breadcrumbs={breadcrumbs}
            mobileTitle={mobileTitle}
            searchQuery={searchQuery}
            searchActive={searchActive}
            onSearchQueryChange={setSearchQuery}
            onSearchOpen={() => setSearchActive(true)}
            onSearchClose={() => {
              setSearchActive(false);
              setSearchQuery('');
            }}
            onOpenSidebar={() => setMobileSidebarOpen(true)}
          />

          <div className="flex flex-1 gap-6 pt-3">
            <div className="flex-1 min-w-0 flex flex-col px-2 md:px-4">
              <main aria-label="Conteúdo principal" className="flex-1">
                {showSearchOverlay ? (
                  <SearchResults
                    query={searchQuery}
                    onNavigate={() => {
                      setSearchActive(false);
                      setSearchQuery('');
                    }}
                  />
                ) : (
                  children
                )}
              </main>

              <Footer />
            </div>

            {!showSearchOverlay && <RightPanel tocHeadings={tocHeadings} />}
          </div>
        </div>
      </div>

      <BackToTop />
    </div>
  );
}
