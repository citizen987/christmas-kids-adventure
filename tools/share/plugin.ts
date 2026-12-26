/** Complemento de Vite: lo que enseñan WhatsApp y otras aplicaciones al compartir el enlace. */
import type { Plugin } from 'vite';
import { compile } from '../content/compile.ts';

/** La dibuja `assets/scripts/postal.mjs`. */
export const CARD = 'postal.png';

/** `home`: dirección publicada, acabada en `/`. Esas aplicaciones no entienden direcciones relativas. */
export function preview(home: string): Record<string, string> {
  const { texts, languages } = compile();
  // No se sabe quién abrirá el enlace: va en el idioma en el que se escribe el juego.
  const t = texts[languages[0].id];
  return {
    'og:type': 'website', 'og:url': home, 'og:site_name': t['app.title'],
    'og:title': t['app.title'], 'og:description': t['app.subtitle'],
    'og:image': home + CARD, 'og:image:type': 'image/png', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': t['app.subtitle'],
  };
}

export function share(home: string): Plugin {
  return {
    name: 'compartir',
    transformIndexHtml: () => [
      ...Object.entries(preview(home)).map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' as const })),
      // X no enseña la imagen en grande sin esta.
      { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
    ],
  };
}
