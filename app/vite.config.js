import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// GitHub Pages can serve either the repo root or docs/. The site is built into docs/, and the
// root gets a copy of the page that points there, so the link works with either setting.
const rootPage = {
  name: 'root-page',
  closeBundle() {
    const html = readFileSync(here('../docs/index.html'), 'utf8');
    writeFileSync(here('../index.html'), html.replaceAll('"./', '"./docs/'));
  },
};

export default {
  base: './',
  plugins: [react(), tailwindcss(), rootPage],
  resolve: { alias: { '@lib': here('../plugins/quanttrainer/lib'), '@': here('./src') } },
  server: { fs: { allow: ['..'] } },
  build: { outDir: here('../docs'), emptyOutDir: true, license: { fileName: 'third-party-licenses.md' }, chunkSizeWarningLimit: 700 },
};
