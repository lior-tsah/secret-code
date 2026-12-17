import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:single` bundles everything into one self-contained index.html
export default defineConfig(({ mode }) => ({
  base: './', // relative paths: works from any host or sub-folder (e.g. GitHub Pages)
  server: { host: true }, // `npm run dev` is reachable from a phone on the same Wi-Fi
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: mode === 'single' ? { outDir: 'dist-single', assetsInlineLimit: 100000000 } : {},
}));
