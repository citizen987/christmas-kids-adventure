import { readFileSync } from 'node:fs';
import { atlas } from './assets/scripts/atlas.mjs';
import { content } from './tools/content/plugin.ts';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  // Rutas relativas: funciona en GitHub Pages sin saber el nombre del repositorio.
  base: './',
  plugins: [atlas(), content()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  build: {
    target: 'es2022',
    // Los marcos y la letra de la interfaz van dentro del CSS: el menú aparece ya vestido.
    assetsInlineLimit: (file) => /\/(interfaz|@fontsource)\//.test(file),
    // Phaser ocupa ~1,5 MB sin comprimir y se carga aparte, al empezar a jugar.
    chunkSizeWarningLimit: 1700,
  },
});
