import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import { SeoProvider, type SeoCollector } from './context/SeoContext';
import { ALL_POSTS, getAllStaticRoutes } from './lib/content';
import { buildHomeSeo, renderSeoHeadTags } from './lib/seo';
import {
  generateFeedXml,
  generateRobotsTxt,
  generateSitemapXml
} from './lib/seoFiles';

export function renderRoute(url: string): { html: string; headTags: string } {
  const collector: SeoCollector = { current: null };
  const html = renderToString(
    <SeoProvider collector={collector}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </SeoProvider>
  );

  const meta = collector.current || buildHomeSeo(1);
  const headTags = renderSeoHeadTags(meta);
  return { html, headTags };
}

export {
  ALL_POSTS,
  getAllStaticRoutes,
  generateSitemapXml,
  generateFeedXml,
  generateRobotsTxt
};
