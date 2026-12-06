import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// BASE_PATH: URL path the atlas is served under, e.g. /interactive-map/ (default: the root).
// Read from the environment or a .env file at build time.
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, '.', '').BASE_PATH || '/',
  plugins: [react()],
}));
