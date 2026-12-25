import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { escenario } from '../../assets/scripts/escenario/index.mjs';

it('el fondo guardado corresponde al mapa actual (si falla: npm run assets)', () => {
  const saved = PNG.sync.read(readFileSync('assets/graficos/escenario.png'));
  const drawn = escenario();
  expect([saved.width, saved.height]).toEqual([drawn.w, drawn.h]);
  expect(Buffer.compare(saved.data, Buffer.from(drawn.data.buffer))).toBe(0);
}, 30_000);
