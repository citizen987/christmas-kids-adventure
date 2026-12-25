import { describe, expect, it } from 'vitest';
import { characters, dialogues, furniture, items, map, t, texts, worldFor } from '../../src/content';
import atlas from '../../assets/graficos/atlas.json';
import { Reach } from '../../src/logic/pathfinding';
import { Session, type GameEvent, type Target } from '../../src/logic/session';
import { cleanName, newGame, parseState, progress, SAVE_VERSION } from '../../src/logic/state';
import { memoryStore, openStore, SAVE_KEY, SaveManager, SETTINGS_KEY } from '../../src/logic/storage';
import { HEROES } from '../../src/logic/types';

const world = worldFor('nora');
const start = (hero: 'aleix' | 'nora' = 'nora') => {
  const w = worldFor(hero);
  return new Session(w, newGame(w, hero, ''), dialogues);
};
/** Toca algo y deja pasar el tiempo hasta llegar. */
function go(session: Session, target: Target): GameEvent[] {
  session.tap(target);
  const events: GameEvent[] = [];
  for (let i = 0; i < 5000 && session.moving; i++) events.push(...session.update(1 / 60, 5));
  expect(session.moving).toBe(false);
  return events;
}

describe('datos', () => {
  it('el mapa es rectangular y solo usa letras de la leyenda', () => {
    for (const row of map.rows) {
      expect(row).toHaveLength(map.rows[0].length);
      for (const c of row) expect(map.legend).toHaveProperty([c]);
    }
  });

  it('muebles sólidos: ni sobre muros ni solapados', () => {
    const used = new Set<string>();
    for (const f of map.furniture) {
      const def = furniture[f.type];
      expect(def, f.type).toBeDefined();
      if (def.flat) continue;
      for (let y = f.y; y < f.y + def.h; y++) {
        for (let x = f.x; x < f.x + def.w; x++) {
          expect(world.tileAt(x, y)?.solid, `${f.type} en ${x},${y}`).toBeFalsy();
          expect(used.has(`${x},${y}`), `${f.type} solapado en ${x},${y}`).toBe(false);
          used.add(`${x},${y}`);
        }
      }
    }
    for (const c of map.characters) expect(used.has(`${c.x},${c.y}`), c.id).toBe(false);
  });

  it('todo lo que se dibuja tiene gráfico', () => {
    const frames = Object.keys(atlas.frames);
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
      const [x, y, rw, rh] = room.rects[0];
      let ok = false;
      for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) ok ||= Number.isFinite(reach.distanceTo({ x: i, y: j }));
      expect(ok, room.id).toBe(true);
    }
    for (const thing of [...w.characters, ...map.items]) expect(reach.besides(thing), thing.id).toBeDefined();
  });

  it('no queda suelo aislado', () => {
    const w = worldFor(hero);
    const reach = new Reach(w, map.spawn);
    for (let y = 0; y < w.height; y++) {
      for (let x = 0; x < w.width; x++) {
        if (w.isWalkable(x, y)) expect(Number.isFinite(reach.distanceTo({ x, y })), `${x},${y}`).toBe(true);
      }
    }
  });

  it('se completa visitándolo todo y hablando con todo el mundo', () => {
    const s = start(hero);
    const events: GameEvent[] = [];
    for (const c of s.world.characters) events.push(...go(s, { kind: 'character', id: c.id }));
    for (const room of map.rooms) {
      expect(s.state.finished).toBe(s.state.visitedRooms.length === map.rooms.length);
      const [x, y, w, h] = room.rects[0];
      events.push(...go(s, { kind: 'floor', x: x + Math.floor(w / 2), y: y + Math.floor(h / 2) }));
    }
    expect(progress(s.world, s.state).complete).toBe(true);
    expect(events.filter((e) => e.type === 'finished')).toHaveLength(1);
  });
});

describe('caminar', () => {
  it('el camino es continuo y no corta esquinas', () => {
    const path = new Reach(world, map.spawn).pathTo({ x: 24, y: 52 });
    expect(path.length).toBeGreaterThan(40);
    let prev = map.spawn;
    for (const p of path) {
      expect(world.isWalkable(p.x, p.y)).toBe(true);
      expect(Math.max(Math.abs(p.x - prev.x), Math.abs(p.y - prev.y))).toBe(1);
      expect(world.isWalkable(p.x, prev.y) && world.isWalkable(prev.x, p.y)).toBe(true);
      prev = p;
    }
  });

  it('al tocar un muro va al suelo más cercano', () => {
    const s = start();
    go(s, { kind: 'floor', x: 0, y: 0 });
    expect(world.isWalkable(s.state.pos.x, s.state.pos.y)).toBe(true);
  });

  it('se puede cambiar de destino a mitad de camino', () => {
    const s = start();
    s.tap({ kind: 'floor', x: 24, y: 12 });
    for (let i = 0; i < 40; i++) s.update(1 / 60, 5);
    go(s, { kind: 'floor', x: 5, y: 7 });
    expect(s.state.pos).toEqual({ x: 5, y: 7 });
    expect(s.position).toEqual({ x: 5, y: 7 });
  });

  it('cambiar de destino cancela la conversación pendiente', () => {
    const s = start();
    s.tap({ kind: 'character', id: 'livia' });
    s.update(0.1, 5);
    const events = go(s, { kind: 'floor', x: 5, y: 7 });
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
