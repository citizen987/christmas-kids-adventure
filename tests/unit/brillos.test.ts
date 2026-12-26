import { expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { CYCLE, shinePlaces, shineSizes } from '../../src/logic/view/shine.ts';
import { artOf, start } from './ayudas.ts';

const { map: { furniture }, furniture: defs } = game.content;
const moments = Array.from({ length: 240 }, (_, i) => (i * CYCLE) / 240);

it('la chispa de cada mueble cae sobre su dibujo, nunca en una esquina vacía', () => {
  const session = start();
  for (const f of furniture.filter((_, index) => session.furnitureReaction(index))) {
    const art = artOf(f);
    for (const kind of ['mueble', 'objeto'] as const) for (const { x, y } of shinePlaces(kind, art, f)) {
      expect(art.painted(x - Math.round(f.x - art.w / 2), y - (f.y - art.h)), `${f.type} en ${f.x},${f.y}`).toBe(true);
    }
  }
});

it('un objeto siempre tiene alguna chispa encendida, y nunca tres a la vez', () => {
  for (const time of moments) {
    const lit = shineSizes('objeto', time).filter(Boolean).length;
    expect(lit, `${time}`).toBeGreaterThan(0);
    expect(lit, `${time}`).toBeLessThan(3);
  }
});

it('la de un mueble descansa, y nunca llega al tamaño de la de un objeto', () => {
  const sizes = moments.map((time) => shineSizes('mueble', time)[0]);
  expect(sizes).toContain(0);
  expect(Math.max(...sizes)).toBeLessThan(Math.max(...moments.flatMap((time) => shineSizes('objeto', time))));
});

it('crece y mengua sin saltos', () => {
  for (const kind of ['objeto', 'mueble'] as const) moments.forEach((time, i) => {
    const [now, next] = [time, moments[(i + 1) % moments.length]].map((t) => shineSizes(kind, t));
    now.forEach((size, n) => expect(Math.abs(size - next[n]), `${kind} ${time}`).toBeLessThanOrEqual(1));
  });
});

it('con menos movimiento queda una sola, quieta y a la vista', () => {
  for (const kind of ['objeto', 'mueble'] as const) {
    const still = shineSizes(kind, 0, true);
    expect(still.filter(Boolean)).toHaveLength(1);
    for (const time of moments) expect(shineSizes(kind, time, true)).toEqual(still);
  }
});

it('la nota se señala como un objeto: es donde empieza la historia', () => {
  expect(Object.keys(defs).filter((type) => defs[type].key)).toEqual(['nota']);
});
