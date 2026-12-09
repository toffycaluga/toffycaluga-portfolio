import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://toffycaluga-portfolio.cirxoft.app',
  trailingSlash: 'always',
  // La portada no precarga nada: ToffyBoy solo se descarga al abrirla.
  prefetch: false,
  build: { inlineStylesheets: 'always' },
  // Ningún script incrustado: así la CSP puede limitarse a script-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
});
