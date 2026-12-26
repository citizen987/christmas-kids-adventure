import { expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Bird, inSight, SCARE, type Perch } from '../../src/logic/world/bird.ts';

const HERO = { x: 100, y: 100 };
const PERCHES: Perch[] = [{ x: 190, y: 100, height: 30 }, { x: 20, y: 110, height: 60 }, { x: 105, y: 100, height: 20 }, { x: 900, y: 900, height: 20 }, { x: 170, y: 60, height: 98 }];
/** Siempre la misma serie, para que la prueba no dependa de la suerte. */
const fixed = () => { let n = 7; return () => (n = (n * 48271) % 2147483647) / 2147483647; };
/** Avanza hasta que pasa algo, un minuto como mucho. */
function until(bird: Bird, event: string) {
  for (let i = 0; i < 1200; i++) if (bird.update(0.05, HERO, PERCHES) === event) return true;
  return false;
}

it('viene de fuera y se posa a la vista, ni encima del protagonista ni lejos', () => {
  const bird = new Bird(fixed());
  expect(bird.visible).toBe(false);
  for (let i = 0; i < 20; i++) {
    expect(until(bird, 'lands')).toBe(true);
    expect(PERCHES.slice(0, 2)).toContain(bird.perch);
    expect(bird.at).toEqual({ x: bird.perch!.x, y: bird.perch!.y - bird.perch!.height });
  }
});

it('se va volando si se le acercan, y al cabo de un rato vuelve', () => {
  const bird = new Bird(fixed());
  until(bird, 'lands');
  const { x, y } = bird.perch!;
  expect(bird.update(0.05, { x: x - SCARE + 2, y }, PERCHES)).toBe('leaves');
  expect(bird.left).toBe(false);
  while (bird.flying) bird.update(0.05, HERO, PERCHES);
  expect(bird.visible).toBe(false);
  expect(until(bird, 'lands')).toBe(true);
});

it('dentro de casa no hay pájaros', () => {
  const inside = new Bird(fixed());
  expect(until(inside, 'lands')).toBe(true);
  expect(inside.update(0.05, undefined, PERCHES)).toBe('leaves');
  for (let i = 0; i < 1200; i++) inside.update(0.05, undefined, PERCHES);
  expect(inside.visible).toBe(false);
});

it('en todo el jardín hay algún sitio donde pueda posarse', () => {
  const { map, furnitureDefs } = game.worldFor(newState(game, 'nora', ''));
  const perches = map.furniture.flatMap(({ type, x, y }) => {
    const height = furnitureDefs[type].perch;
    return height ? [{ x, y, height }] : [];
  });
  for (const [x, y] of [[317, 560], [272, 710], [60, 780], [420, 700], [420, 850], [270, 850]]) {
    expect(perches.filter((p) => inSight(p, { x, y })).length, `${x},${y}`).toBeGreaterThan(1);
  }
});
