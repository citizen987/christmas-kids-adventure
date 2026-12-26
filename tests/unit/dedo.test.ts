/** A qué se refiere un dedo que no acierta del todo. */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session, type Target } from '../../src/logic/session.ts';
import { targetAt, type Seen } from '../../src/logic/touchables.ts';
import type { Point } from '../../src/logic/types.ts';
import { pick, REACH, type Touchable } from '../../src/logic/view/touch.ts';
import type { Art } from '../../src/logic/world/cover.ts';
import { artOf } from './ayudas.ts';

/** Un cuadrado de lado `size` alrededor de un punto. */
const square = (what: string, x: number, y: number, size: number, more: Partial<Touchable<string>> = {}): Touchable<string> => ({
  what, center: { x, y }, kind: 'mueble', depth: y, reaches: true,
  gap: (p, max) => {
    const gap = Math.hypot(Math.max(0, Math.abs(p.x - x) - size / 2), Math.max(0, Math.abs(p.y - y) - size / 2));
    return gap <= max ? gap : Infinity;
  },
  ...more,
});

describe('entre lo que hay cerca', () => {
  const at = (x: number, things: Touchable<string>[], open = true, y = 0) => pick({ x, y }, 1, things, open);

  it('llega más allá del dibujo, y no mucho más', () => {
    const big = [square('sofa', 0, 0, 100)];
    expect(at(50 + REACH - 1, big)).toBe('sofa');
    expect(at(50 + REACH + 1, big)).toBeUndefined();
  });

  it('entre dos, el más cercano: las zonas no se pisan', () => {
    const two = [square('a', 0, 0, 40), square('b', 60, 0, 40)];
    expect(at(29, two)).toBe('a');
    expect(at(31, two)).toBe('b');
  });

  it('lo que está justo bajo el dedo gana a lo de al lado', () => {
    expect(at(19, [square('a', 0, 0, 40), square('b', 42, 0, 40)])).toBe('a');
  });

  it('lo pequeño que hay encima de un mueble va antes', () => {
    const things = [square('mesa', 0, 0, 200), square('regalo', 0, 0, 20, { kind: 'objeto' })];
    expect(at(16, things)).toBe('regalo');
    expect(at(40, things)).toBe('mesa');
  });

  it('un objeto lleva algo de ventaja a la persona de al lado', () => {
    const things = [square('livia', 0, 0, 40, { kind: 'persona' }), square('pelusa', 40, 0, 20, { kind: 'objeto' })];
    expect(at(23, things)).toBe('pelusa');
    expect(at(10, things)).toBe('livia');
  });

  it('sobre otra cosa, o desde otra estancia, no llega más lejos', () => {
    expect(at(60, [square('sofa', 0, 0, 100)], false)).toBeUndefined();
    expect(at(60, [square('sofa', 0, 0, 100, { reaches: false })])).toBeUndefined();
  });

  it('las alfombras y las puertas no salen de su dibujo, y ceden ante lo demás', () => {
    const rug = square('alfombra', 0, 0, 200, { kind: 'suelo' });
    expect(at(110, [rug])).toBeUndefined();
    expect(at(60, [rug])).toBe('alfombra');
    expect(at(60, [rug, square('sofa', 0, 0, 100)])).toBe('sofa');
  });
});

const arts: Record<string, Art> = {};
const read = (name: string, columns = 1, rows = 1): Art => arts[name] ??= (() => {
  const { width, height, data } = PNG.sync.read(readFileSync(`assets/graficos/${name}.png`));
  const [w, h] = [width / columns, height / rows];
  return { w, h, painted: (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[(y * width + x) * 4 + 3] > 0 };
})();

/** Lo que falta por encima de la cabeza. */
const above = ({ w, h, painted }: Art) => Array.from({ length: h }, (_, y) => y).findIndex((y) => Array.from({ length: w }, (_, x) => x).some((x) => painted(x, y)));

describe('por toda la casa, con los dibujos de verdad', () => {
  const state = newState(game, 'nora', '');
  state.visitedRooms = game.content.map.rooms.map((r) => r.id);
  const session = new Session(game, state);
  const { world } = session;
  /** Un móvil normal, de cerca. */
  const ZOOM = 5 / 3;
  const seen: Seen = {
    people: world.characters.filter((c) => !c.hidden).map(({ id, look = id, x, y }) => {
      const art = read(`personaje/${look}`, 7, 3);
      return { id, x, y: y + 3, flip: false, art, tall: art.h - above(art) };
    }),
    furnitureArt: artOf,
    itemArt: ({ id, look = id }) => read(`objeto/${look}`),
    shineOf: () => undefined,
  };
  const at = (p: Point) => targetAt(p, ZOOM, session, seen);
  const things: { target: Target; x: number; y: number }[] = [
    ...seen.people.map(({ id, x, y, tall }) => ({ target: { kind: 'character', id } as Target, x, y: y - tall / 2 })),
    ...session.itemsInSight.map(({ id, x, y }) => ({ target: { kind: 'item', id } as Target, x, y: y - 8 })),
    ...world.map.furniture.flatMap((f, index) => (!f.hidden && session.furnitureReaction(index) && !world.furnitureDefs[f.type]?.rug && world.furnitureDefs[f.type]?.flat !== 'dintel'
      ? [{ target: { kind: 'furniture', index } as Target, x: f.x, y: f.y - artOf(f).h / 2 }] : [])),
  ];

  it('un dedo que falla 14 px por cualquier lado casi siempre acierta', () => {
    let right = 0;
    let lost = 0;
    const tries = things.flatMap((t) => Array.from({ length: 16 }, (_, i) => ({ t, turn: (i * Math.PI) / 8 })));
    for (const { t, turn } of tries) {
      const got = at({ x: t.x + (Math.cos(turn) * 14) / ZOOM, y: t.y + (Math.sin(turn) * 14) / ZOOM });
      if (got.kind === 'floor') lost++;
      else if (JSON.stringify(got) === JSON.stringify(t.target)) right++;
    }
    expect(things.length).toBeGreaterThan(30);
    expect(lost / tries.length).toBeLessThan(0.02);
    expect(right / tries.length).toBeGreaterThan(0.93);
  });

  it('en todas las estancias queda suelo libre para andar', () => {
    const rooms: Record<string, { all: number; free: number }> = {};
    for (let y = 2; y < world.height; y += 6) for (let x = 2; x < world.width; x += 6) {
      const room = world.roomAt({ x, y })?.id;
      if (!room || !world.isFree({ x, y })) continue;
      const count = rooms[room] ??= { all: 0, free: 0 };
      count.all++;
      if (at({ x, y }).kind === 'floor') count.free++;
    }
    for (const [room, { all, free }] of Object.entries(rooms)) expect(free / all, room).toBeGreaterThan(0.45);
  });
});
