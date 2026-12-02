import { copyFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = '/CS601-portfolio/';

/**
 * Lets the React app own every path under /app/ (React Router picks the page).
 * Dev + preview: serves app/index.html for /app/... paths that aren't files.
 * GitHub Pages has no rewrites, so the build copies the app page to 404.html;
 * unknown URLs then load the app, which shows the right route (or its Not Found page).
 * @returns {import('vite').Plugin} The Vite plugin.
 */
function appFallback() {
  const appPath = new RegExp(`^${BASE}app(/[^.]*)?$`); // /CS601-portfolio/app, /app/log, ... (no file extension)
  const rewrite = (req, _res, next) => {
    if (appPath.test(req.url?.split('?')[0] ?? '')) {
      req.url = `${BASE}app/index.html`;
    }
    next();
  };
  return {
    name: 'app-fallback',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
    async closeBundle() {
      await copyFile(resolve(__dirname, 'dist/app/index.html'), resolve(__dirname, 'dist/404.html'));
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), appFallback()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        journey: resolve(__dirname, 'journey.html'),
        resume: resolve(__dirname, 'resume.html'),
        contact: resolve(__dirname, 'contact.html'),
        app: resolve(__dirname, 'app/index.html'),
      },
    },
  },
});
