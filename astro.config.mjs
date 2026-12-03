import { defineConfig } from 'astro/config';

// Páginas como arquivos (b-tree.html) e CSS embutido: o site funciona
// servido de qualquer pasta, só com links relativos.
export default defineConfig({
  build: { format: 'file', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
