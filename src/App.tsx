import { Route, Routes, useLocation } from 'react-router-dom';
import { UpdateNotifier } from './components/UpdateNotifier';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { ArchivesPage } from './pages/ArchivesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PostPage } from './pages/PostPage';
import { TagsPage } from './pages/TagsPage';
import { TaxonomyDetailPage } from './pages/TaxonomyDetailPage';

function FallbackRoute() {
  const location = useLocation();
  const pageMatch = location.pathname.match(/^\/page(\d+)\/?$/);
  if (pageMatch) {
    const pageNum = Number.parseInt(pageMatch[1], 10);
    if (!Number.isNaN(pageNum) && pageNum >= 1) {
      return <HomePage pageOverride={pageNum} />;
    }
  }
  return <NotFoundPage />;
}

export function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/posts/:slug" element={<PostPage />} />
        <Route path="/posts/:slug/" element={<PostPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/" element={<CategoriesPage />} />
        <Route
          path="/categories/:slug"
          element={<TaxonomyDetailPage type="category" />}
        />
        <Route
          path="/categories/:slug/"
          element={<TaxonomyDetailPage type="category" />}
        />
        <Route path="/tags" element={<TagsPage />} />
        <Route path="/tags/" element={<TagsPage />} />
        <Route path="/tags/:slug" element={<TaxonomyDetailPage type="tag" />} />
        <Route
          path="/tags/:slug/"
          element={<TaxonomyDetailPage type="tag" />}
        />
        <Route path="/archives" element={<ArchivesPage />} />
        <Route path="/archives/" element={<ArchivesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="*" element={<FallbackRoute />} />
      </Routes>
      <UpdateNotifier />
    </ThemeProvider>
  );
}
