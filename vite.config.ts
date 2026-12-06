import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// Read at build time, from the environment or a .env file:
// - BASE_PATH: URL path the atlas is served under, e.g. /interactive-map/ (default: the root);
// - UMAMI_*: audience measurement, exposed to the app (see src/lib/analytics.ts).
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, '.', '').BASE_PATH || '/',
  envPrefix: ['VITE_', 'UMAMI_'],
  plugins: [react()],
}));
