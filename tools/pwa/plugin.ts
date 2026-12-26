/** Complemento de Vite: lo que hace falta para instalar el juego y jugar sin conexión. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { compile } from '../content/compile.ts';

const WORKER = new URL('./worker.js', import.meta.url);
const RETIRED = new URL('./retired.js', import.meta.url);
const NIGHT = '#141a3a';

export function manifest() {
  const { texts, languages } = compile();
  const [{ id: lang }] = languages;
  const t = texts[lang];
  const icon = (name: string, size: number, purpose: 'any' | 'maskable') => ({ src: `./${name}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose });
  return {
    // Relativas al manifiesto: en GitHub Pages el juego está en una subcarpeta.
    id: './', start_url: './', scope: './',
    name: t['app.title'], short_name: t['app.short'], description: t['app.subtitle'],
    lang, categories: ['games', 'kids'],
    display: 'fullscreen', orientation: 'any',
    background_color: NIGHT, theme_color: NIGHT,
    icons: [icon('icono', 192, 'any'), icon('icono-512', 512, 'any'), icon('icono-recortable', 512, 'maskable')],
  };
}

/** Sin `offline`, retira de los móviles lo que se hubiera guardado. `unused`: lo que se publica pero el juego no usa, que no se guarda. */
export function pwa(build: string, offline: boolean, unused: string[]): Plugin {
  return {
    name: 'pwa',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(manifest()) });
    },
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'build', content: build }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: manifest().short_name }, injectTo: 'head' },
    ],
    /** Con todo ya escrito, también lo de `public/`. */
    writeBundle({ dir }) {
      if (!offline) return writeFileSync(join(dir!, 'sw.js'), readFileSync(RETIRED));
      const files = readdirSync(dir!, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js')
        .map((f) => join(f.parentPath, f.name).slice(dir!.length + 1).replaceAll('\\', '/')).filter((f) => !unused.includes(f)).sort();
      const head = `const BUILD = ${JSON.stringify(build)};\nconst FILES = ${JSON.stringify(files)};\n`;
      writeFileSync(join(dir!, 'sw.js'), head + readFileSync(WORKER, 'utf8'));
    },
  };
}
