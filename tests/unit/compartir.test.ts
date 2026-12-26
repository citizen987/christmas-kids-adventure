/** La vista previa al compartir el enlace. */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { postal } from '../../assets/scripts/postal.mjs';
import { compile } from '../../tools/content/compile.ts';
import { CARD, preview } from '../../tools/share/plugin.ts';

const { homepage } = JSON.parse(readFileSync('package.json', 'utf8')) as { homepage: string };
const file = readFileSync(`public/${CARD}`);

it('lleva título, frase e imagen, con la dirección completa', () => {
  const tags = preview(homepage);
  expect(tags['og:title']).toBe('Christmas Kids Adventure');
  expect(tags['og:description']).toBeTruthy();
  expect(tags['og:image']).toMatch(/^https:\/\/.+[^/]\/postal\.png$/);
});

it('la postal está al día, mide lo que se dice y pesa poco (si falla: npm run assets)', () => {
  const saved = PNG.sync.read(file);
  const drawn = postal(compile().cover);
  const tags = preview(homepage);
  expect([`${saved.width}`, `${saved.height}`]).toEqual([tags['og:image:width'], tags['og:image:height']]);
  expect(Buffer.compare(saved.data, Buffer.from(drawn.data.buffer))).toBe(0);
  // WhatsApp no enseña las que pesan mucho.
  expect(file.length).toBeLessThan(300_000);
});
