/** Patinar sobre la piscina helada: se nota distinto, pero se llega igual. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session, type Target } from '../../src/logic/session.ts';
import type { Point } from '../../src/logic/types.ts';
import { groundAt } from '../../src/logic/world/soundscape.ts';
import { said } from './ayudas.ts';

const SPEED = 95;
const at = (pos: Point, flags: string[] = [], inventory: string[] = []) => {
  const state = newState(game, 'nora', '');
  Object.assign(state, { pos: { ...pos }, flags, inventory, visitedRooms: ['jardin', 'piscina'] });
  return new Session(game, state);
};

/** Anda hasta parar, mirando cada fotograma. */
function skate(s: Session, target: Target, each: (s: Session) => void = () => {}) {
  s.tap(target);
  return keepOn(s, each);
}
function keepOn(s: Session, each: (s: Session) => void = () => {}) {
  const events = [];
  let seconds = 0;
  for (; s.moving && seconds < 60; seconds += 1 / 60) { events.push(...s.update(1 / 60, SPEED)); each(s); }
  expect(s.moving).toBe(false);
  return { events, seconds };
}
const { world } = at({ x: 440, y: 710 });
const ice: Point[] = [];
for (let y = 602; y < 756; y += 14) for (let x = 350; x < 492; x += 14) if (world.isFree({ x, y }) && groundAt(world, { x, y }) === 'hielo') ice.push({ x, y });

/** Nunca dentro de nada. En las esquinas vale rozar menos de un píxel, igual que al andar. */
const clear = ({ world: w, position: { x, y }, state }: Session) => {
  const near = [-0.5, 0, 0.5].some((i) => [-0.5, 0, 0.5].some((j) => w.isFree({ x: x + i, y: y + j })));
  if (!near || !w.isFree(state.pos)) throw new Error(`dentro de algo, en ${x},${y}`);
};

it('el bordillo y la pared de la piscina no son hielo', () => {
  expect(groundAt(world, { x: 420, y: 700 })).toBe('hielo');
  for (const [x, y] of [[354, 700], [488, 700], [420, 752], [420, 612]]) expect(groundAt(world, { x, y }), `${x},${y}`).toBe('losas');
});

it('de cualquier punto del hielo a cualquier otro: se para justo donde se toca, sin pisar nada y sin tardar más', () => {
  expect(ice.length).toBeGreaterThan(40);
  let [calm, fast] = [0, 0];
  // Una de cada once parejas: con todas pasa igual, pero tarda casi un minuto.
  for (const [i, from] of ice.entries()) for (const [j, to] of ice.entries()) {
    if (from === to || (i + j * 7) % 11) continue;
    const s = at(from);
    const { seconds } = skate(s, { kind: 'floor', ...to }, clear);
    expect(s.state.pos).toEqual(to);
    const slow = at(from);
    slow.slides = false;
    const walked = skate(slow, { kind: 'floor', ...to }, clear).seconds;
    expect(seconds).toBeLessThan(walked + 0.12);
    [calm, fast] = [calm + walked, fast + seconds];
  }
  expect(fast).toBeLessThan(calm);
}, 30_000);

it('cambiar de idea a medio camino describe una curva, y también se llega', () => {
  let curves = 0;
  for (const from of ice.filter((_, i) => i % 6 === 0)) for (const first of ice.filter((_, i) => i % 7 === 0)) for (const then of ice.filter((_, i) => i % 8 === 0)) {
    const s = at(from);
    s.tap({ kind: 'floor', ...first });
    for (let i = 0; i < 20; i++) s.update(1 / 60, SPEED);
    const straight = s.route({ kind: 'floor', ...then });
    let bent = false;
    const { seconds } = skate(s, { kind: 'floor', ...then }, (now) => { clear(now); bent ||= now.moving && offLine(now.position, straight) > 2; });
    if (bent && straight.length === 1) curves++;
    expect(s.state.pos).toEqual(then);
    expect(seconds).toBeLessThan(4);
  }
  expect(curves).toBeGreaterThan(20);
}, 30_000);
const offLine = (p: Point, [to]: Point[]) => Math.hypot(p.x - to.x, p.y - to.y);

describe('con las cosas de la piscina', () => {
  it('se habla con Siro, se le da la pelota y se cogen el regalo y la pelusa patinando', () => {
    const s = at({ x: 372, y: 660 }, [], ['pelota']);
    expect(said(skate(s, { kind: 'character', id: 'siro' }).events)).toBeDefined();
    skate(s, { kind: 'character', id: 'siro', using: 'pelota' });
    expect(s.state.flags).toContain('siro_se_despierta');
    skate(s, { kind: 'item', id: 'regalo_azul' });
    expect(s.state.inventory).toContain('regalo_azul');
    const fluff = s.itemsInWorld.find((i) => Math.hypot(i.x - 372, i.y - 742) < 3)!;
    skate(s, { kind: 'item', id: fluff.id });
    expect(s.state.inventory).toContain(fluff.id);
    expect(said(skate(s, { kind: 'character', id: 'siro' }).events)).toBeDefined();
  });
});

describe('la velocidad', () => {
  const speeds = (s: Session, to: Point) => {
    const list: { v: number; skating?: string; ground: string }[] = [];
    let last = { ...s.position };
    skate(s, { kind: 'floor', ...to }, (now) => {
      list.push({ v: Math.hypot(now.position.x - last.x, now.position.y - last.y) * 60, skating: now.skating, ground: groundAt(now.world, now.position) });
      last = { ...now.position };
    });
    return list.slice(0, -1);
  };

  it('coge impulso, corre más que andando y frena antes de parar', () => {
    const run = speeds(at({ x: 364, y: 720 }), { x: 478, y: 720 });
    expect(Math.max(...run.map((r) => r.v))).toBeGreaterThan(SPEED * 1.3);
    expect(run.at(-1)!.v).toBeLessThan(SPEED * 0.75);
    expect(run[2].skating).toBe('pushes');
    expect(run.at(-1)!.skating).toBe('coasts');
  });

  it('fuera del hielo se anda como siempre, también al salir de él', () => {
    const outside = speeds(at({ x: 272, y: 700 }), { x: 272, y: 800 });
    for (const { v, skating } of outside) { expect(v).toBeCloseTo(SPEED, 3); expect(skating).toBeUndefined(); }
    const leaving = speeds(at({ x: 440, y: 720 }), { x: 290, y: 720 });
    expect(leaving.at(-1)!.v).toBeCloseTo(SPEED, 3);
    expect(leaving.filter((r) => r.ground !== 'hielo').every((r) => !r.skating || r.ground === 'losas')).toBe(true);
  });

  it('con menos movimiento, siempre a la misma', () => {
    const s = at({ x: 364, y: 720 });
    s.slides = false;
    for (const { v } of speeds(s, { x: 478, y: 720 })) expect(v).toBeCloseTo(SPEED, 3);
  });
});
