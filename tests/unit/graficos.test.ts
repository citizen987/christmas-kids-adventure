import { readdirSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { escenario } from '../../assets/scripts/escenario/index.mjs';
// @ts-expect-error: igual.
import { FOTOGRAMAS } from '../../assets/scripts/muebles/animado.mjs';
import { compile } from '../../tools/content/compile.ts';

it('el fondo guardado corresponde al mapa actual (si falla: npm run assets)', () => {
  const saved = PNG.sync.read(readFileSync('assets/graficos/escenario.png'));
  const drawn = escenario();
  expect([saved.width, saved.height]).toEqual([drawn.w, drawn.h]);
  expect(Buffer.compare(saved.data, Buffer.from(drawn.data.buffer))).toBe(0);
}, 30_000);

it('cada mueble con ritmo tiene su tira de dibujos, y ninguna sobra (si falla: npm run assets)', () => {
  const size = (path: string) => { const { width, height } = PNG.sync.read(readFileSync(path)); return [width, height]; };
  const moving = Object.entries(compile().furniture).filter(([, f]) => f.fps).map(([id]) => id);
  expect(readdirSync('assets/graficos/animacion').map((f) => f.replace('.png', '')).sort()).toEqual(moving.sort());
  for (const id of moving) {
    const [w, h] = size(`assets/graficos/mueble/${id}.png`);
    expect(size(`assets/graficos/animacion/${id}.png`), id).toEqual([w * FOTOGRAMAS, h]);
  }
});
