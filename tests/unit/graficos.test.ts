import { readdirSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { escenario } from '../../assets/scripts/escenario/index.mjs';
// @ts-expect-error: igual.
import { FOTOGRAMAS } from '../../assets/scripts/muebles/animado.mjs';
// @ts-expect-error: igual.
import { POSTURAS } from '../../assets/scripts/personajes/posturas.mjs';
import { COMPANION, HERO } from '../../src/logic/story/types.ts';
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

it('cada personaje tiene todas sus posturas en las tres vistas (si falla: npm run assets)', () => {
  for (const file of readdirSync('assets/graficos/personaje')) {
    const { width, height, data } = PNG.sync.read(readFileSync(`assets/graficos/personaje/${file}`));
    const [w, h] = [width / POSTURAS, height / 3];
    expect(Number.isInteger(w) && Number.isInteger(h), file).toBe(true);
    for (let view = 0; view < 3; view++) for (let n = 0; n < POSTURAS; n++) {
      let painted = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[((view * h + y) * width + n * w + x) * 4 + 3]) painted++;
      expect(painted, `${file}, vista ${view}, postura ${n}`).toBeGreaterThan(150);
    }
  }
});

it('cada cara del guion está dibujada para quien la pone, ninguna sobra y todas son distintas', () => {
  const { story, heroes } = compile();
  const drawn = readdirSync('assets/graficos/retrato');
  const used = story.scenes.flatMap((s) => [...s.lines, ...(s.hints ?? [])]).filter((l) => l.face);
  expect(used.length).toBeGreaterThan(0);
  // Quien juega y el otro niño pueden ser cualquiera de los dos.
  const wanted = used.flatMap(({ who, face }) => ([HERO, COMPANION].includes(who) ? heroes : [who]).map((id) => `${id}_${face}.png`));
  expect(drawn.filter((file) => file.includes('_')).sort()).toEqual([...new Set(wanted)].sort());
  const pictures = drawn.map((file) => readFileSync(`assets/graficos/retrato/${file}`).toString('base64'));
  expect(new Set(pictures).size).toBe(drawn.length);
});
