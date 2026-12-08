import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SUB_ROUTES = [
  'login',
  'news',
  'gallery',
  'library',
  'memorandums',
  'internships',
  'admissions',
  'messages',
  'settings',
];

function staticSpaFallbackPlugin(): Plugin {
  return {
    name: 'bdrnk-static-spa-fallback',
    closeBundle() {
      const outDir = resolve(__dirname, '../sys-internal-bdrnk-mgmt-942x');
      const indexHtml = resolve(outDir, 'index.html');
      if (!existsSync(indexHtml)) return;

      // Ensure direct static navigation and refreshes work cleanly on GitHub Pages / Nginx
      for (const route of SUB_ROUTES) {
        const routeDir = resolve(outDir, route);
        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }

      // Copy 404.html inside hidden root as an extra SPA fallback layer
      copyFileSync(indexHtml, resolve(outDir, '404.html'));

      // Restrict crawlers explicitly inside hidden directory as defense-in-depth
      writeFileSync(
        resolve(outDir, 'robots.txt'),
        'User-agent: *\nDisallow: /\n',
        'utf8'
      );
    },
  };
}

export default defineConfig({
  base: '/sys-internal-bdrnk-mgmt-942x/',
  plugins: [react(), staticSpaFallbackPlugin()],
  build: {
    outDir: '../sys-internal-bdrnk-mgmt-942x',
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port: 5179,
    strictPort: false,
  },
});
