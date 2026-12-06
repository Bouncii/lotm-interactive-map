import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { seo } from './vite-plugin-seo.ts';

// Read at build time, from the environment or a .env file:
// - BASE_PATH: URL path the atlas is served under, e.g. /interactive-map/ (default: the root);
// - SITE_URL: public address of the atlas, for search engines and link previews (vite-plugin-seo.ts);
// - UMAMI_*: audience measurement, exposed to the app (see src/lib/analytics.ts).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: env.BASE_PATH || '/',
    envPrefix: ['VITE_', 'UMAMI_'],
    plugins: [react(), seo(env.SITE_URL)],
  };
});
