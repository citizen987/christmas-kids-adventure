import { frames as atlasFrames } from 'virtual:atlas';
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Reach } from '../../src/logic/world/pathfinding.ts';
import type { Thing } from '../../src/logic/types.ts';
import { center, go, start } from './ayudas.ts';

const { map, furniture, items, characters } = game.content;
const world = game.worldFor(newState(game, 'nora', ''));

/** Dibujos con los que puede salir algo. */
const looks = (t: Thing, name?: string) => [t.look ?? name, ...(t.states ?? []).map((s) => s.look)].filter((l) => l !== undefined);

describe('datos del escenario', () => {
  it('todo lo que cambia de sitio va a parar a una estancia', () => {
    for (const t of [...map.characters, ...map.items]) for (const s of t.states ?? []) {
      if (s.x !== undefined) expect(world.roomAt({ x: s.x, y: s.y! }), `${t.id} en ${s.x},${s.y}`).toBeDefined();
    }
  });

  it('los muebles están dentro de una estancia y no atraviesan muros', () => {
    for (const f of map.furniture) {
      const def = furniture[f.type];
      // Los abetos también forman el bosque de alrededor, donde no se llega.
      if (def.flat || f.type.startsWith('abeto')) continue;
      // Las columnas marcan justo el límite entre salón y comedor.
      if (f.type === 'columna') continue;
      const rooms = [f.x - def.w / 2 + 1, f.x, f.x + def.w / 2 - 1].map((x) => world.roomAt({ x, y: f.y - def.h / 2 })?.id);
      expect(rooms[1], `${f.type} en ${f.x},${f.y}`).toBeDefined();
      expect(new Set(rooms).size, `${f.type} en ${f.x},${f.y}: ${rooms}`).toBe(1);
    }
  });

  it('cada estancia y cada mueble pertenecen a una zona de luz', () => {
    const zones = map.zones.map((z) => z.id);
    for (const room of map.rooms) {
      expect(zones, room.id).toContain(room.zone);
      expect(world.zoneAt(center(room.shapes[0])), room.id).toBe(room.zone);
    }
    for (const f of map.furniture) if (!furniture[f.type].flat) expect(world.zoneAt({ x: f.x, y: f.y - 1 }), `${f.type} en ${f.x},${f.y}`).toBeDefined();
  });

  it('solo nieva en el jardín y la piscina', () => {
    const open = map.rooms.filter((r) => world.isOpen(center(r.shapes[0]))).map((r) => r.id);
    expect(open.sort()).toEqual(['jardin', 'piscina']);
  });

  it('todas las puertas tienen marco y se pasa por debajo', () => {
    const doors = map.furniture.filter((f) => furniture[f.type].flat === 'dintel');
    for (const d of doors) expect(world.clearLine({ x: d.x, y: d.y - 44 }, { x: d.x, y: d.y + 2 }), d.type).toBe(true);
    const inside = map.rooms.filter((r) => r.zone !== 'jardin' && r.zone !== 'salon').length;
    expect(doors.length).toBeGreaterThanOrEqual(inside);
  });

  it('todo lo que se dibuja tiene gráfico', () => {
    const frames = Object.keys(atlasFrames);
    for (const f of Object.keys(furniture)) expect(frames).toContain(`mueble/${f}`);
    for (const i of map.items) for (const look of looks(i, i.id)) expect(frames).toContain(`objeto/${look}`);
    for (const i of items) if (!map.items.some((p) => p.id === i)) expect(frames).toContain(`objeto/${i}`);
    const people = new Set([...characters, ...game.heroes.flatMap((h) => game.worldFor(newState(game, h, '')).map.characters.flatMap((c) => looks(c, c.id)))]);
    for (const c of people) for (const dir of ['down', 'up', 'side']) for (const n of [0, 1, 2, 3]) expect(frames).toContain(`personaje/${c}/${dir}/${n}`);
  });
});

describe.each(game.heroes)('recorrido con %s', (hero) => {
  const w = game.worldFor(newState(game, hero, ''));

  it('todas las estancias, personajes y objetos son alcanzables', () => {
    const reach = new Reach(w, map.spawn);
    for (const room of map.rooms) {
      const target = reach.nearestTo(center(room.shapes[0]));
      expect(w.roomAt(target)?.id, room.id).toBe(room.id);
    }
    for (const thing of [...w.characters, ...map.items.filter((i) => !i.hidden)]) expect(reach.besides(thing), thing.id).toBeDefined();
  });

  it('se llega junto a todos los muebles de los que habla el guion', () => {
    const reach = new Reach(w, map.spawn);
    const named = new Set(game.content.story.scenes.flatMap(({ trigger: t }) => [t.on === 'tocar' ? t.id : '', ...(t.with ?? [])]));
    for (const f of map.furniture.filter((f) => f.room && named.has(f.type))) {
      const spot = reach.nextTo(f)!;
      expect(w.roomAt(spot)?.id, f.type).toBe(f.room);
      expect(Math.abs(spot.x - f.x) - furniture[f.type].w / 2, f.type).toBeLessThan(24);
      expect(Math.abs(spot.y - f.y), f.type).toBeLessThan(40);
    }
  });

  it('no queda suelo aislado en ninguna estancia', () => {
    const reach = new Reach(w, map.spawn);
    const lost = new Set<string>();
    for (let y = 0; y < w.height; y += 4) {
      for (let x = 0; x < w.width; x += 4) {
        const p = { x, y };
        if (w.isFree(p) && w.roomAt(p) && !Number.isFinite(reach.distanceTo(p))) lost.add(`${x},${y}`);
      }
    }
    // Se toleran los huecos entre muebles donde no cabría nadie.
    for (const first of [...lost]) {
      const pocket = lost.delete(first) ? [first] : [];
      for (const at of pocket) {
        const [x, y] = at.split(',').map(Number);
        for (const next of [`${x + 4},${y}`, `${x - 4},${y}`, `${x},${y + 4}`, `${x},${y - 4}`]) if (lost.delete(next)) pocket.push(next);
      }
      expect(pocket.length * 16, `hueco en ${first}`).toBeLessThan(400);
    }
  });
});

describe('caminar', () => {
  it('el camino va en líneas rectas y sin atravesar nada', () => {
    const path = new Reach(world, map.spawn).pathTo({ x: 118, y: 662 });
    expect(path.length).toBeGreaterThan(4);
    // Una malla sin estirar daría un punto cada 8 píxeles.
    expect(path.length).toBeLessThan(60);
    let prev = map.spawn;
    for (const p of path) {
      expect(world.clearLine(prev, p)).toBe(true);
      prev = p;
    }
  });

  it('sin obstáculos va directo al punto tocado', () => {
    expect(new Reach(world, { x: 190, y: 290 }).pathTo({ x: 290, y: 300 })).toEqual([{ x: 290, y: 300 }]);
  });

  it('al tocar un muro va al suelo más cercano, sin salir de la casa', () => {
    const s = start();
    go(s, { kind: 'floor', x: 39, y: 172 });
    expect(world.isFree(s.state.pos)).toBe(true);
    expect(world.roomAt(s.state.pos)?.id).toBe('dorm_ninos');
  });

  it('no habla con nadie a través de un muro', () => {
    for (const c of world.characters) {
      const spot = new Reach(world, map.spawn).besides(c)!;
      expect(world.clearLine(spot, c, true), c.id).toBe(true);
    }
  });

  it('se puede cambiar de destino a mitad de camino', () => {
    const s = start();
    s.tap({ kind: 'floor', x: 480, y: 350 });
    for (let i = 0; i < 40; i++) s.update(1 / 60, 80);
    go(s, { kind: 'floor', x: 140, y: 176 });
    expect(s.state.pos).toEqual({ x: 140, y: 176 });
    expect(s.position).toEqual({ x: 140, y: 176 });
  });

  it('cambiar de destino cancela la conversación pendiente', () => {
    const s = start();
    s.tap({ kind: 'character', id: 'livia' });
    s.update(0.1, 80);
    const events = go(s, { kind: 'floor', x: 140, y: 176 });
    expect(events.some((e) => e.type === 'scene')).toBe(false);
  });
});
