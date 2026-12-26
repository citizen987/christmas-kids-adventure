import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Runaway } from '../../src/logic/world/runaway.ts';

const FROM = { x: 200, y: 100 };
const PATH = [{ x: 120, y: 100 }, { x: 120, y: 40 }];
const FAR = { x: 400, y: 100 };
const NEAR = { x: 260, y: 110 };

describe('quien corre a esconderse', () => {
  it('no se mueve hasta que ve al protagonista', () => {
    const runaway = new Runaway(FROM, PATH);
    for (let i = 0; i < 200; i++) expect(runaway.update(0.05, FAR)).toBeUndefined();
    expect(runaway.at).toEqual(FROM);
    expect(runaway.update(0.05, NEAR)).toBe('starts');
  });

  it('da un brinco, rueda por su camino y acaba a cubierto aunque ya no lo miren', () => {
    const runaway = new Runaway(FROM, PATH);
    runaway.update(0.05, NEAR);
    runaway.update(0.2, NEAR);
    expect(runaway.height).toBeGreaterThan(5);
    expect(runaway.running).toBe(false);
    let seconds = 0;
    for (; !runaway.gone && seconds < 5; seconds += 0.05) runaway.update(0.05, FAR);
    expect(seconds).toBeLessThan(2);
    expect(runaway.height).toBe(0);
    expect(runaway.at).toEqual(PATH[1]);
    expect(runaway.update(0.05, NEAR)).toBeUndefined();
  });

  it('espera al aire libre y llega sin atravesar muebles ni paredes', () => {
    const world = game.worldFor(newState(game, 'nora', ''));
    const runaways = world.map.characters.filter((c) => c.flees);
    expect(runaways.length).toBeGreaterThan(0);
    for (const c of runaways) {
      const { from, path } = c.flees!;
      expect(world.isFree(from), c.id).toBe(true);
      expect(world.isOpen(from), c.id).toBe(true);
      const points = [from, ...path];
      points.slice(1).forEach((to, i) => expect(world.clearLine(points[i], to), `${c.id}, tramo ${i + 1}`).toBe(true));
      expect(world.clearLine(path.at(-1)!, c, true), c.id).toBe(true);
    }
  });
});
