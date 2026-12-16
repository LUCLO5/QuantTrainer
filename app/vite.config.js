import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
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
    copyFileSync(here('../docs/og.png'), here('../og.png')); // link previews need one fixed address
  },
};

export default {
  base: './',
  plugins: [react(), tailwindcss(), rootPage],
  resolve: { alias: { '@lib': here('../plugins/quanttrainer/lib'), '@': here('./src') } },
  server: { fs: { allow: ['..'] } },
  build: { outDir: here('../docs'), emptyOutDir: true, cssMinify: false, /* Tailwind already minifies. A second pass drops the standard backdrop-filter and kills the glass in Chrome. */ license: { fileName: 'third-party-licenses.md' }, chunkSizeWarningLimit: 700 },
};
