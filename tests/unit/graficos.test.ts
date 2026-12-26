import { readdirSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { alrededores } from '../../assets/scripts/escenario/alrededores.mjs';
// @ts-expect-error: igual.
import { escenario } from '../../assets/scripts/escenario/index.mjs';
// @ts-expect-error: igual.
import { FOTOGRAMAS } from '../../assets/scripts/muebles/animado.mjs';
// @ts-expect-error: igual.
import { POSTURAS } from '../../assets/scripts/personajes/posturas.mjs';
// @ts-expect-error: igual.
import { vinetas } from '../../assets/scripts/vinetas.mjs';
import { compile } from '../../tools/content/compile.ts';
import { drawnFaces, missingFaces, usedFaces } from '../../tools/content/faces.ts';
import { drawnVignettes, missingVignettes, usedVignettes } from '../../tools/content/vignettes.ts';

it('el fondo guardado corresponde al mapa actual (si falla: npm run assets)', () => {
  const saved = PNG.sync.read(readFileSync('assets/graficos/escenario.png'));
  const drawn = escenario();
  expect([saved.width, saved.height]).toEqual([drawn.w, drawn.h]);
  expect(Buffer.compare(saved.data, Buffer.from(drawn.data.buffer))).toBe(0);
}, 30_000);

it('lo de fuera corresponde al mapa y deja libre el escenario (si falla: npm run assets)', () => {
  const saved = PNG.sync.read(readFileSync('assets/graficos/alrededores.png'));
  const drawn = alrededores();
  expect([saved.width, saved.height]).toEqual([drawn.w, drawn.h]);
  expect(Buffer.compare(saved.data, Buffer.from(drawn.data.buffer))).toBe(0);
  const { w, h } = compile().map.size;
  const [mx, my] = [(saved.width - w) / 2, (saved.height - h) / 2];
  let wrong = 0;
  for (let y = 0; y < saved.height; y++) for (let x = 0; x < saved.width; x++) {
    const inside = x >= mx && y >= my && x < mx + w && y < my + h;
    if ((saved.data[(y * saved.width + x) * 4 + 3] === 0) !== inside) wrong++;
  }
  expect(wrong).toBe(0);
}, 30_000);

it('cada mueble con ritmo tiene su tira de dibujos, y ninguna sobra (si falla: npm run assets)', () => {
  const size = (path: string) => { const { width, height } = PNG.sync.read(readFileSync(path)); return [width, height]; };
  const moving = Object.entries(compile().furniture).filter(([, f]) => f.fps).map(([id]) => id);
  expect(readdirSync('assets/graficos/animacion').map((f) => f.replace('.png', '')).sort()).toEqual(moving.sort());
  for (const id of moving) {
    const [w, h] = size(`assets/graficos/mueble/${id}.png`);
    const [long, high] = size(`assets/graficos/animacion/${id}.png`);
    expect(high, id).toBe(h);
    expect(Number.isInteger(long / w) && long / w >= FOTOGRAMAS, id).toBe(true);
  }
});

it('cada mueble que cambia a la vista tiene su tira (si falla: npm run assets)', () => {
  const read = (path: string) => PNG.sync.read(readFileSync(path));
  const changing = Object.entries(compile().furniture).filter(([, f]) => f.arrives).map(([id]) => id);
  expect(readdirSync('assets/graficos/cambio').map((f) => f.replace('.png', '')).sort()).toEqual(changing.sort());
  for (const id of changing) expect(Number.isInteger(read(`assets/graficos/cambio/${id}.png`).width / read(`assets/graficos/mueble/${id}.png`).width), id).toBe(true);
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
  const content = compile();
  expect(missingFaces(content)).toEqual([]);
  expect(drawnFaces().sort()).toEqual([...usedFaces(content).keys()].sort());
  const pictures = readdirSync('assets/graficos/retrato').map((file) => readFileSync(`assets/graficos/retrato/${file}`).toString('base64'));
  expect(new Set(pictures).size).toBe(pictures.length);
});

it('las viñetas del caso están al día, ninguna sobra y se avisa si falta una (si falla: npm run assets)', () => {
  const content = compile();
  expect(missingVignettes(content)).toEqual([]);
  expect(drawnVignettes().sort()).toEqual([...usedVignettes(content).keys()].sort());
  expect(missingVignettes(content, drawnVignettes().filter((id) => id !== 'zuco_encima'))).toEqual(['«zuco_encima», en caso.yaml › objetos › regalo_rojo']);
  for (const [id, { w, h, data }] of Object.entries(vinetas() as Record<string, { w: number; h: number; data: Uint8Array }>)) {
    const saved = PNG.sync.read(readFileSync(`assets/graficos/vineta/${id}.png`));
    expect([saved.width, saved.height], id).toEqual([w, h]);
    expect(Buffer.compare(saved.data, Buffer.from(data)), id).toBe(0);
  }
});

it('si falta el dibujo de una cara, dice de quién, cuál y en qué frase', () => {
  const drawn = drawnFaces().filter((id) => id !== 'zuco_suplicando' && id !== 'nora_riendo');
  const missing = missingFaces(compile(), drawn).join('\n');
  expect(missing).toContain('«zuco» no tiene dibujada la cara «suplicando», que pide guion.');
  expect(missing).toContain('«nora» no tiene dibujada la cara «riendo»');
});
