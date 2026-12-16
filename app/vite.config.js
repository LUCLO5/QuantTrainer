import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// Built into docs/ so GitHub Pages can serve it straight from the main branch.
export default {
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@lib': here('../plugins/quanttrainer/lib'), '@': here('./src') } },
  server: { fs: { allow: ['..'] } },
  build: { outDir: here('../docs'), emptyOutDir: true, license: { fileName: 'third-party-licenses.md' }, chunkSizeWarningLimit: 700 },
};
