import { frames } from 'virtual:atlas';
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { fencePieces } from '../../src/logic/world/fence.ts';
import { defOf, furnitureDepth, itemDepth, settle } from '../../src/logic/world/things.ts';
import { World } from '../../src/logic/world/world.ts';

const { map, furniture: defs } = game.content;
const pieces = fencePieces(map, defs);
const front = Math.max(...pieces.map((p) => p.y));
const world = new World(map, defs);

describe('quién tapa a quién', () => {
  it('un objeto en el suelo queda detrás de quien está delante', () => {
    for (const item of map.items.filter((i) => world.isFree(i) && !i.hidden)) expect(itemDepth(item, map.furniture, defs), item.id).toBe(item.y);
  });

  it('un objeto encima de un mueble se ve sobre él', () => {
    let resting = 0;
    for (const thing of map.items) for (const item of [thing, ...(thing.states ?? []).map((_, i) => settle(thing, i))]) {
      const under = map.furniture.filter((f) => {
        const { flat, w, h } = defOf(f, defs);
        return !flat && Math.abs(item.x - f.x) <= w / 2 && item.y <= f.y && item.y >= f.y - h;
      });
      resting += under.length;
      for (const f of under) expect(itemDepth(item, map.furniture, defs), `${item.id} sobre ${f.type}`).toBeGreaterThan(furnitureDepth(f, defs));
    }
    expect(resting).toBeGreaterThanOrEqual(3);
  });

  it('la valla de abajo tapa a todo lo que hay en el jardín', () => {
    for (const f of map.furniture) expect(furnitureDepth(f, defs), `${f.type} en ${f.x},${f.y}`).toBeLessThan(front);
    for (let x = 0; x < world.width; x++) for (let y = front - 32; y < front; y++) expect(world.isFree({ x, y }) && world.roomAt({ x, y }) !== undefined, `${x},${y}`).toBe(false);
  });
});

describe('la valla', () => {
  it('tiene dibujo para cada pieza, y ningún tramo es más largo que el suyo', () => {
    for (const { art, w } of pieces) {
      expect(frames).toHaveProperty([`valla/${art}`]);
      if (art === 'tramo') expect(w).toBeLessThanOrEqual(frames['valla/tramo'].frame.w);
    }
  });

  it('se abre donde está el portón, con un pilar a cada lado', () => {
    const gate = map.furniture.find((f) => f.y === front)!;
    const half = defOf(gate, defs).w / 2;
    const row = pieces.filter((p) => p.y === front);
    for (const x of [gate.x - half, gate.x + half]) expect(row.some((p) => p.art === 'pilar' && p.x === x)).toBe(true);
    for (const p of row.filter((p) => p.art === 'tramo')) expect(Math.abs(p.x - gate.x), `tramo en ${p.x}`).toBeGreaterThanOrEqual(half + p.w / 2);
  });
});
