import { readFileSync } from 'node:fs';
import { atlas } from './assets/scripts/atlas.mjs';
import { content } from './tools/content/plugin.ts';
import { share, CARD } from './tools/share/plugin.ts';
import { pwa } from './tools/pwa/plugin.ts';
import { defineConfig } from 'vite';

const { version, homepage } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string; homepage: string };

/** Distinta en cada compilación, aunque no cambie el número de versión. */
const build = `${version}-${Date.now().toString(36)}`;

/** `false` y publicar: salida de emergencia si lo guardado en los móviles diera problemas. Ver la decisión 28. */
const OFFLINE = true;

export default defineConfig({
  // Rutas relativas: funciona en GitHub Pages sin saber el nombre del repositorio.
  base: './',
  plugins: [atlas(), content(), share(homepage), pwa(build, OFFLINE, [CARD])],
  define: { __APP_VERSION__: JSON.stringify(version), __BUILD__: JSON.stringify(build), __OFFLINE__: JSON.stringify(OFFLINE) },
  build: {
    target: 'es2022',
    // Los marcos y la letra de la interfaz van dentro del CSS: el menú aparece ya vestido.
    assetsInlineLimit: (file) => /\/(interfaz|@fontsource)\//.test(file),
    // Phaser ocupa ~1,5 MB sin comprimir y se carga aparte, al empezar a jugar.
    chunkSizeWarningLimit: 1700,
  },
});
