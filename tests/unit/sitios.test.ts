/** Dónde se pone el protagonista para hablar, coger o mirar: que siempre se vea bien. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session, type Target } from '../../src/logic/session.ts';
import type { Point } from '../../src/logic/types.ts';
import { Cover } from '../../src/logic/world/cover.ts';
import { defOf } from '../../src/logic/world/things.ts';
import { artOf, go, TALL } from './ayudas.ts';

const { map: { spawn }, furniture: defs } = game.content;

/** Momentos de la partida en los que las cosas están en sitios distintos. */
const MOMENTS: Record<string, string[]> = {
  'al empezar': [],
  'con los regalos a la vista': ['zuco_se_aparta', 'siro_se_despierta', 'banera_vacia'],
  'en la comida': ['banera_vacia', 'invitado', 'fin', 'pelusin'],
};

function sessionAt(flags: string[], pos: Point = spawn): Session {
  const state = newState(game, 'nora', '');
  state.flags.push(...flags);
  state.pos = { ...pos };
  const session = new Session(game, state);
  expect(session.world.isFree(pos), `salida en ${pos.x},${pos.y}`).toBe(true);
  return session;
}

interface Case { name: string; target: Target; at: Point; room?: string }

/** Todo lo que contesta al tocarlo. */
function casesOf(s: Session): Case[] {
  const { furniture, characters } = s.world.map;
  const things = furniture.flatMap((f, index): Case[] => (!f.hidden && f.room && s.furnitureReaction(index) ? [{ name: f.type, target: { kind: 'furniture', index }, at: f, room: f.room }] : []));
  const people = characters.filter((c) => !c.hidden).map((c): Case => ({ name: c.id, target: { kind: 'character', id: c.id }, at: c }));
  return [...things, ...people, ...s.itemsInWorld.map((i): Case => ({ name: i.id, target: { kind: 'item', id: i.id }, at: i }))];
}

/** Dónde se acaba al tocar algo saliendo de `from`. */
const spotFor = (flags: string[], target: Target, from?: Point) => sessionAt(flags, from).route(target).at(-1)!;

const named = (flags: string[], name: string) => casesOf(sessionAt(flags)).find((c) => c.name === name)!;

describe.each(Object.entries(MOMENTS))('%s', (_moment, flags) => {
  const session = sessionAt(flags);
  const { world } = session;
  const cases = casesOf(session);
  const spots = cases.map((c) => ({ ...c, spot: spotFor(flags, c.target) }));

  it('se llega junto a todo, en su misma estancia', () => {
    expect(cases.length).toBeGreaterThan(15);
    for (const { name, spot, at, room } of spots) {
      expect(spot, name).toBeDefined();
      expect(world.isFree(spot), name).toBe(true);
      expect(Math.hypot(spot.x - at.x, spot.y - at.y), name).toBeLessThan(60);
      if (room) expect(world.roomAt(spot)?.id, name).toBe(room);
      else expect(world.clearLine(spot, at, true), name).toBe(true);
    }
  });

  it('el protagonista nunca queda escondido, ni bajo una puerta', () => {
    for (const { name, spot } of spots) {
      expect([...new Cover().update(spot, TALL, world.map.furniture, defs, artOf)].map((i) => world.map.furniture[i].type), name).toEqual([]);
      const door = world.map.furniture.find((d) => defOf(d, defs).flat === 'dintel' && Math.abs(d.x - spot.x) < 20 && spot.y < d.y && spot.y > d.y - 44);
      expect(door?.type, name).toBeUndefined();
    }
  });

  it('no tapa el mueble que mira', () => {
    for (const { name, target, spot } of spots) {
      if (target.kind !== 'furniture') continue;
      const f = world.map.furniture[target.index];
      // Delante de un espejo hay que ponerse.
      if (defOf(f, defs).frontal) continue;
      const art = artOf(f);
      let [all, under] = [0, 0];
      for (let y = 0; y < art.h; y++) for (let x = 0; x < art.w; x++) {
        if (!art.painted(x, y)) continue;
        all++;
        const [px, py] = [f.x - art.w / 2 + x, f.y - art.h + y];
        if (Math.abs(px - spot.x) <= 9 && py <= spot.y && py >= spot.y - TALL) under++;
      }
      expect(under / all, name).toBeLessThan(0.4);
    }
  });

  it('por detrás, solo en la mesa, donde no hay otro sitio', () => {
    const behind = spots.filter(({ target, at, spot }) => {
      const back = target.kind === 'furniture' ? defOf(world.map.furniture[target.index], defs).h : 8;
      return spot.y < at.y - back && Math.abs(spot.x - at.x) < 12;
    }).map((c) => c.name);
    const seated = ['elisa', 'zuco', 'sira', 'livia'];
    expect(behind.filter((name) => flags.includes('fin') ? !seated.includes(name) : true)).toEqual([]);
  });
});

it('el espejo, la diana y los cuadros se miran justo de frente, sin taparlos del todo', () => {
  for (const { name, target, at } of casesOf(sessionAt([])).filter((c) => ['espejo', 'diana', 'cuadro_perro'].includes(c.name))) {
    const s = sessionAt([]);
    go(s, target);
    expect(s.state.pos.x, name).toBe(at.x);
    expect(s.state.facing, name).toBe('up');
    const billar = s.world.map.furniture.find((f) => f.type === 'billar')!;
    if (name !== 'espejo') expect(billar.y - artOf(billar).h - s.state.pos.y, `${name}, tras el billar`).toBeGreaterThan(-15);
    // La cabeza queda por debajo de su mitad.
    expect(s.state.pos.y - TALL, name).toBeGreaterThan(at.y - 12);
  }
});

it('el espejo del baño se mira justo de frente, también si se toca desde el salón', () => {
  const { target, at } = named([], 'espejo');
  for (const from of [{ x: 60, y: 344 }, { x: 170, y: 344 }, spawn]) {
    const s = sessionAt([], from);
    go(s, target);
    expect(s.world.roomAt(s.state.pos)?.id).toBe('bano');
    expect(s.state.pos.x).toBe(at.x);
    expect(s.state.pos.y).toBeGreaterThan(at.y);
    expect(s.state.facing).toBe('up');
  }
});

describe('con quien está de pie', () => {
  const people = casesOf(sessionAt([])).filter((c) => c.target.kind === 'character');
  const { world } = sessionAt([]);

  it('se habla a su lado, a su misma altura y cara a cara', () => {
    for (const c of people) {
      const s = sessionAt([]);
      go(s, c.target);
      expect(s.state.pos.y, c.name).toBe(c.at.y);
      expect(Math.abs(s.state.pos.x - c.at.x), c.name).toBeLessThan(30);
      expect(s.state.facing, c.name).toBe(s.state.pos.x < c.at.x ? 'right' : 'left');
    }
  });

  it('se queda en el lado del que viene', () => {
    let tried = 0;
    // A la derecha de Livia, la punta del árbol del salón taparía al protagonista.
    const covered = ['livia 1'];
    for (const c of people) for (const side of [-1, 1]) for (const away of [18, 30, 45, 60]) {
      if (covered.includes(`${c.name} ${side}`)) continue;
      const from = { x: c.at.x + side * away, y: c.at.y };
      if (!world.isFree(from) || !world.clearLine(from, { x: c.at.x + side * 18, y: c.at.y }) || world.roomAt(from)?.id !== world.roomAt(c.at)?.id) continue;
      tried++;
      expect(Math.sign(spotFor([], c.target, from).x - c.at.x), `${c.name} desde ${from.x},${from.y}`).toBe(side);
    }
    expect(tried).toBeGreaterThan(30);
  });
});
