import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, '.ssr-tmp');

function stripDefaultSeoBlock(template) {
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');
}

function writeRouteHtml(route, html) {
  if (route === '/404.html') {
    fs.writeFileSync(path.join(DIST_DIR, '404.html'), html, 'utf8');
    return;
  }
  const clean = route.replace(/^\/+|\/+$/g, '');
  const targetDir = clean ? path.join(DIST_DIR, clean) : DIST_DIR;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function verifyContentIntegrity(posts, validRoutes) {
  const errors = [];
  const validRouteSet = new Set(validRoutes);

  for (const post of posts) {
    // Verify cover image exists in dist
    if (post.image?.path && post.image.path.startsWith('/')) {
      const imgDisk = path.join(DIST_DIR, post.image.path.replace(/^\//, ''));
      if (!fs.existsSync(imgDisk)) {
        errors.push(`Missing cover image in ${post.slug}: ${post.image.path}`);
      }
    }

    // Verify all inline images and videos exist in dist
    const mediaMatches = post.html.matchAll(/<(?:img|video|source)[^>]+src="([^"]+)"/g);
    for (const match of mediaMatches) {
      const src = match[1];
      if (src.startsWith('/assets/')) {
        const mediaDisk = path.join(DIST_DIR, src.replace(/^\//, ''));
        if (!fs.existsSync(mediaDisk)) {
          errors.push(`Missing article media in ${post.slug}: ${src}`);
        }
      }
    }

    // Verify internal links point to valid routes
    const linkMatches = post.html.matchAll(/data-internal-route="([^"]+)"/g);
    for (const match of linkMatches) {
      const rawRoute = match[1].split('#')[0];
      if (rawRoute && !validRouteSet.has(rawRoute)) {
        errors.push(`Broken internal link in ${post.slug}: ${rawRoute}`);
      }
    }
  }

  return errors;
}

async function main() {
  const ssrEntry = path.join(SSR_DIR, 'entry-server.js');
  if (!fs.existsSync(ssrEntry)) {
    throw new Error(`SSR entry not found at ${ssrEntry}`);
  }

  const templatePath = path.join(DIST_DIR, 'index.html');
  const rawTemplate = fs.readFileSync(templatePath, 'utf8');
  const cleanTemplate = stripDefaultSeoBlock(rawTemplate);

  const serverModule = await import(pathToFileURL(ssrEntry).href);
  const routes = serverModule.getAllStaticRoutes();
  const routesToRender = [...routes, '/404.html'];

  for (const route of routesToRender) {
    const { html, headTags } = serverModule.renderRoute(route);
    const finalHtml = cleanTemplate
      .replace('<!--app-head-->', headTags)
      .replace('<!--app-html-->', html);
    writeRouteHtml(route, finalHtml);
  }

  // Write static SEO & syndication files
  fs.writeFileSync(
    path.join(DIST_DIR, 'sitemap.xml'),
    serverModule.generateSitemapXml(),
    'utf8'
  );
  fs.writeFileSync(
    path.join(DIST_DIR, 'feed.xml'),
    serverModule.generateFeedXml(),
    'utf8'
  );
  fs.writeFileSync(
    path.join(DIST_DIR, 'robots.txt'),
    serverModule.generateRobotsTxt(),
    'utf8'
  );

  // Verify every article's internal links and local images
  const integrityErrors = verifyContentIntegrity(
    serverModule.ALL_POSTS,
    routes
  );

  // Cleanup temporary SSR bundle
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  if (integrityErrors.length > 0) {
    console.error('Content integrity check failed:\n' + integrityErrors.join('\n'));
    process.exit(1);
  }

  console.log(
    `Prerendered ${routesToRender.length} static routes + sitemap.xml, feed.xml, robots.txt (0 broken links/images).`
  );
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
