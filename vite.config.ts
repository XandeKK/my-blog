import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function normalizeBase(raw?: string): string {
  if (!raw || raw === '/') return '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ mode }) => {
  const base = normalizeBase(process.env.VITE_BASE_PATH || '/');
  const buildId = process.env.BUILD_ID || new Date().toISOString();
  let isSsrBuild = false;
  let resolvedOutDir = 'dist';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'emit-build-version',
        configResolved(config) {
          isSsrBuild = Boolean(config.build.ssr);
          resolvedOutDir = path.resolve(config.root, config.build.outDir);
        },
        closeBundle() {
          if (isSsrBuild) return;
          fs.mkdirSync(resolvedOutDir, { recursive: true });
          fs.writeFileSync(
            path.join(resolvedOutDir, 'version.json'),
            JSON.stringify({ version: buildId }),
            'utf8'
          );
        }
      },
      {
        name: 'dev-seo-endpoints',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const url = (req.url || '').split('?')[0];
            if (url === '/version.json') {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(JSON.stringify({ version: buildId }));
              return;
            }
            if (url !== '/sitemap.xml' && url !== '/feed.xml' && url !== '/robots.txt') {
              return next();
            }

            try {
              const mod = await server.ssrLoadModule('/src/lib/seoFiles.ts');
              if (url === '/sitemap.xml') {
                res.setHeader('Content-Type', 'application/xml; charset=utf-8');
                res.end(mod.generateSitemapXml());
                return;
              }
              if (url === '/feed.xml') {
                res.setHeader('Content-Type', 'application/atom+xml; charset=utf-8');
                res.end(mod.generateFeedXml());
                return;
              }
              if (url === '/robots.txt') {
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(mod.generateRobotsTxt());
                return;
              }
            } catch (err) {
              console.error('[dev-seo-endpoints]', err);
            }
            return next();
          });
        }
      }
    ],
    define: {
      __BUILD_MODE__: JSON.stringify(mode),
      __BUILD_ID__: JSON.stringify(buildId)
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true
    },
    preview: {
      host: '0.0.0.0',
      port: 3000
    }
  };
});
