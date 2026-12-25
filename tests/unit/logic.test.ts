import { describe, expect, it } from 'vitest';
import { characters, dialogues, furniture, items, map, t, texts, worldFor } from '../../src/content';
import { frames as atlasFrames } from 'virtual:atlas';
import { Reach } from '../../src/logic/pathfinding';
import { Session, type GameEvent, type Target } from '../../src/logic/session';
import { cleanName, newGame, parseState, progress, SAVE_VERSION } from '../../src/logic/state';
import { memoryStore, openStore, SAVE_KEY, SaveManager, SETTINGS_KEY } from '../../src/logic/storage';
import { HEROES, type Shape } from '../../src/logic/types';

const world = worldFor('nora');
const start = (hero: 'aleix' | 'nora' = 'nora') => {
  const w = worldFor(hero);
  return new Session(w, newGame(w, hero, ''), dialogues);
};
const center = ([kind, a, b, c, d]: Shape) => (kind === 'rect' ? { x: a + c / 2, y: b + d / 2 } : { x: a, y: b });
/** Toca algo y deja pasar el tiempo hasta llegar. */
function go(session: Session, target: Target): GameEvent[] {
  session.tap(target);
  const events: GameEvent[] = [];
  for (let i = 0; i < 5000 && session.moving; i++) events.push(...session.update(1 / 60, 80));
  expect(session.moving).toBe(false);
  return events;
}

describe('datos', () => {
  it('los muebles están dentro de una estancia y no atraviesan muros', () => {
    for (const f of map.furniture) {
      const def = furniture[f.type];
      expect(def, f.type).toBeDefined();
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

  it('todas las puertas tienen marco y se pasa por debajo', () => {
    const doors = map.furniture.filter((f) => furniture[f.type].flat === 'dintel');
    for (const d of doors) expect(world.clearLine({ x: d.x, y: d.y - 44 }, { x: d.x, y: d.y + 2 }), d.type).toBe(true);
    const inside = map.rooms.filter((r) => r.zone !== 'fuera' && r.zone !== 'estar').length;
    expect(doors.length).toBeGreaterThanOrEqual(inside);
  });

  it('todo lo que se dibuja tiene gráfico', () => {
    const frames = Object.keys(atlasFrames);
    for (const f of Object.keys(furniture)) expect(frames).toContain(`mueble/${f}`);
    for (const i of Object.values(items)) expect(frames).toContain(i.sprite);
    for (const c of Object.keys(characters)) {
      for (const dir of ['down', 'up', 'side']) {
        for (const n of [0, 1, 2, 3]) expect(frames).toContain(`personaje/${c}/${dir}/${n}`);
      }
    }
  });

  it('hay textos para estancias, personajes, objetos y diálogos', () => {
    const keys = [
      ...map.rooms.map((r) => `room.${r.id}`),
      ...Object.keys(characters).map((c) => `char.${c}`),
      ...Object.keys(items).flatMap((i) => [`item.${i}`, `item.${i}.desc`]),
      ...Object.values(dialogues).flat(2),
    ];
    for (const k of keys) expect(texts, k).toHaveProperty([k]);
    for (const c of Object.keys(characters)) expect(dialogues[c]?.length, c).toBeGreaterThan(0);
  });
});

describe.each(HEROES)('recorrido con %s', (hero) => {
  it('todas las estancias, personajes y objetos son alcanzables', () => {
    const w = worldFor(hero);
    const reach = new Reach(w, map.spawn);
    for (const room of map.rooms) {
      const target = reach.nearestTo(center(room.shapes[0]));
      expect(w.roomAt(target)?.id, room.id).toBe(room.id);
    }
    for (const thing of [...w.characters, ...map.items]) expect(reach.besides(thing), thing.id).toBeDefined();
  });

  it('no queda suelo aislado en ninguna estancia', () => {
    const w = worldFor(hero);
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

  it('se completa visitándolo todo y hablando con todo el mundo', () => {
    const s = start(hero);
    const events: GameEvent[] = [];
    for (const c of s.world.characters) events.push(...go(s, { kind: 'character', id: c.id }));
    for (const room of map.rooms) {
      expect(s.state.finished).toBe(s.state.visitedRooms.length === map.rooms.length);
      events.push(...go(s, { kind: 'floor', ...center(room.shapes[0]) }));
    }
    expect(progress(s.world, s.state).complete).toBe(true);
    expect(events.filter((e) => e.type === 'finished')).toHaveLength(1);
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
    expect(events.some((e) => e.type === 'talk')).toBe(false);
  });
});

describe('interactuar', () => {
  it('recoge un objeto una sola vez', () => {
    const s = start();
    expect(go(s, { kind: 'item', id: 'galleta' })).toContainEqual({ type: 'picked', id: 'galleta' });
    expect(s.state.inventory).toEqual(['galleta']);
    expect(s.itemsInWorld).toHaveLength(0);
  });

  it('las conversaciones avanzan y se quedan en la última', () => {
    const s = start();
    const lines = () => go(s, { kind: 'character', id: 'aleix' }).find((e) => e.type === 'talk');
    expect(lines()).toMatchObject({ lines: dialogues.aleix[0] });
    expect(lines()).toMatchObject({ lines: dialogues.aleix[1] });
    expect(lines()).toMatchObject({ lines: dialogues.aleix[1] });
  });
});

describe('guardado', () => {
  const manager = (text?: string) => {
    const store = memoryStore();
    if (text !== undefined) store.setItem(SAVE_KEY, text);
    return new SaveManager(store, worldFor);
  };

  it('guarda y recupera la partida', () => {
    const s = start();
    go(s, { kind: 'item', id: 'galleta' });
    const m = manager();
    expect(m.save(s.state)).toBe(true);
    expect(m.load()).toEqual({ status: 'ok', state: s.state });
    m.clear();
    expect(m.load()).toEqual({ status: 'empty' });
  });

  it('sin datos o en blanco: vacío', () => {
    expect(manager().load().status).toBe('empty');
    expect(manager('  ').load().status).toBe('empty');
  });

  it.each(['{mal', 'null', '[]', '42', '"x"', '{}', '{"version":1}', '{"version":1,"hero":"otro"}', `{"version":${SAVE_VERSION + 1},"hero":"nora"}`])(
    'irrecuperable: %s', (text) => expect(manager(text).load().status).toBe('damaged'));

  it('repara lo que puede de una partida a medias', () => {
    const state = parseState({
      version: 1, hero: 'nora', heroName: 7, pos: { x: 0, y: 0 }, facing: 'arriba',
      visitedRooms: ['salon', 'salon', 'luna', 3], talks: { zuco: 2, nadie: 1, siro: 'x', roman: -1 },
      inventory: ['galleta', 'dragón'], taken: null, finished: 'sí',
    }, worldFor)!;
    expect(state).toEqual({
      ...newGame(world, 'nora', 'Nora'), visitedRooms: ['salon'], talks: { zuco: 2 },
      inventory: ['galleta'], taken: ['galleta'],
    });
  });

  it('una partida de la versión 1 conserva el progreso y vuelve al inicio', () => {
    const old = {
      version: 1, hero: 'aleix', heroName: 'Copo', pos: { x: 14, y: 33 }, facing: 'up',
      visitedRooms: ['dorm_ninos', 'jardin'], talks: { bruno: 1 }, taken: ['galleta'], inventory: ['galleta'], finished: false,
    };
    expect(manager(JSON.stringify(old)).load()).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, pos: map.spawn } });
  });

  it('una partida terminada en la casa antigua se puede seguir en la nueva', () => {
    const w = worldFor('nora');
    const old = { ...newGame(w, 'nora', 'Copo'), version: 3, pos: { x: 300, y: 1386 }, visitedRooms: ['salon', 'cocina', 'despacho'], finished: true };
    expect(manager(JSON.stringify(old)).load()).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, visitedRooms: ['salon', 'cocina'], pos: map.spawn, finished: false } });
  });

  it('sigue funcionando si el navegador bloquea el guardado', () => {
    const { store, persistent } = openStore(() => { throw new Error('bloqueado'); });
    expect(persistent).toBe(false);
    const full = new SaveManager({ ...store, setItem: () => { throw new Error('lleno'); } }, worldFor);
    expect(full.save(newGame(world, 'nora', ''))).toBe(false);
  });

  it('ajustes dañados vuelven a los normales', () => {
    const store = memoryStore();
    const m = new SaveManager(store, worldFor);
    for (const text of ['{mal', 'null', '{"text":"enorme"}']) {
      store.setItem(SETTINGS_KEY, text);
      expect(m.loadSettings()).toEqual({ text: 'normal', speed: 'normal' });
    }
    m.saveSettings({ text: 'grande', speed: 'rapida' });
    expect(m.loadSettings()).toEqual({ text: 'grande', speed: 'rapida' });
  });
});

describe('nombre y textos', () => {
  it('limpia el nombre', () => {
    expect(cleanName('  Ana   Mar ', 'nora')).toBe('Ana Mar');
    expect(cleanName('   ', 'aleix')).toBe('Aleix');
    expect(cleanName('{hero}\n', 'nora')).toBe('hero');
    expect(Array.from(cleanName('🎄'.repeat(20), 'nora'))).toHaveLength(12);
  });

  it('sustituye parámetros y muestra las claves que faltan', () => {
    expect(t('game.picked', { item: '$& X' })).toBe('Has cogido: $& X');
    expect(t('no.existe')).toBe('no.existe');
  });
});
