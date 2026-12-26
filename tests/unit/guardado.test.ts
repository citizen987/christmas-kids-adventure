import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { parseState } from '../../src/logic/save/parse.ts';
import { newState, SAVE_VERSION } from '../../src/logic/save/state.ts';
import { memoryStore, openStore, SAVE_KEY, SaveManager, SETTINGS_KEY } from '../../src/logic/save/storage.ts';
import { go, said, start } from './ayudas.ts';

const { spawn } = game.content.map;
const manager = (text?: string) => {
  const store = memoryStore();
  if (text !== undefined) store.setItem(SAVE_KEY, text);
  return new SaveManager(store, game);
};
/** Escenas que se dan por vistas tras haber saludado a alguien. */
const greeted = (id: string, hero = 'nora') => game.storyFor(hero).on({ on: 'hablar', id }).filter((s) => !s.repeat && s.when.length === 0).slice(0, 1).map((s) => s.id);

describe('partida guardada', () => {
  it('guarda y recupera', () => {
    const s = start();
    go(s, { kind: 'item', id: 'galleta' });
    go(s, { kind: 'character', id: 'elisa' });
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
      version: SAVE_VERSION, hero: 'nora', heroName: 7, pos: { x: 0, y: 0 }, facing: 'arriba',
      visitedRooms: ['salon', 'salon', 'luna', 3], talks: { zuco: 2, nadie: 1, siro: 'x', roman: -1 },
      inventory: ['galleta', 'dragón'], taken: null, seen: 'todo', flags: [4], finished: 'sí',
    }, game)!;
    expect(state).toEqual({ ...newState(game, 'nora', 'Nora'), visitedRooms: ['salon'], talks: { zuco: 2 }, inventory: ['galleta'], taken: ['galleta'] });
  });

  it('versión 1: conserva el progreso y vuelve al inicio', () => {
    const old = {
      version: 1, hero: 'aleix', heroName: 'Copo', pos: { x: 14, y: 33 }, facing: 'up',
      visitedRooms: ['dorm_ninos', 'jardin'], talks: { bruno: 1 }, taken: ['galleta'], inventory: ['galleta'], finished: false,
    };
    expect(manager(JSON.stringify(old)).load()).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, pos: spawn, seen: greeted('bruno', 'aleix'), flags: [], hint: null } });
  });

  it('versión 3: una partida terminada en la casa antigua se puede seguir en la nueva', () => {
    const old = { ...newState(game, 'nora', 'Copo'), version: 3, pos: { x: 300, y: 1386 }, visitedRooms: ['cocina', 'despacho'], finished: true };
    expect(manager(JSON.stringify(old)).load()).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, visitedRooms: ['cocina'], pos: spawn, finished: false } });
  });

  it('versión 4: sigue donde estaba y no repite los saludos', () => {
    const { seen, flags, ...rest } = newState(game, 'nora', 'Copo');
    const old = { ...rest, version: 4, pos: { x: 140, y: 176 }, talks: { elisa: 3 }, finished: true };
    const loaded = manager(JSON.stringify(old)).load();
    expect(loaded).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, seen: greeted('elisa'), flags, finished: false } });
    expect(seen).toEqual([]);
    const fresh = start();
    const first = said(go(fresh, { kind: 'character', id: 'elisa' }));
    const again = start();
    if (loaded.status === 'ok') Object.assign(again.state, loaded.state);
    expect(said(go(again, { kind: 'character', id: 'elisa' }))).not.toEqual(first);
  });

  it('versión 5: aún no había pistas por niveles', () => {
    const { hint, ...rest } = newState(game, 'nora', 'Copo');
    const old = { ...rest, version: 5, seen: ['inicio.nota'], talks: { aleix: 1 } };
    expect(manager(JSON.stringify(old)).load()).toEqual({ status: 'ok', state: { ...old, version: SAVE_VERSION, hint } });
  });

  it('recuerda por qué pista iba, y olvida las que no existen', () => {
    const load = (hint: unknown) => parseState({ ...newState(game, 'nora', 'Copo'), hint }, game)!.hint;
    expect(load({ id: 'pistas.mirar_a_zuco', calls: 2 })).toEqual({ id: 'pistas.mirar_a_zuco', calls: 2 });
    expect(load({ id: 'pistas.mirar_a_zuco', calls: 99 })).toEqual({ id: 'pistas.mirar_a_zuco', calls: 3 });
    for (const bad of [{ id: 'pistas.nada', calls: 1 }, { id: 'inicio.nota', calls: 1 }, { id: 'pistas.mirar_a_zuco', calls: 'x' }, 7]) expect(load(bad)).toBeNull();
  });

  it('una partida terminada lo sigue estando, salvo que el final pida ahora algo más', () => {
    const base = newState(game, 'nora', 'Copo');
    const gifts = game.content.collections.flatMap((c) => c.items);
    const done = {
      ...base, finished: true, visitedRooms: game.content.map.rooms.map((r) => r.id),
      talks: Object.fromEntries(game.peopleFor('nora').map((id) => [id, 1])), inventory: gifts, taken: gifts,
      flags: game.content.story.ending.flatMap((c) => (c.op === 'marca' ? [c.arg] : [])),
    };
    const finished = (raw: object) => {
      const loaded = manager(JSON.stringify(raw)).load();
      return loaded.status === 'ok' && loaded.state.finished;
    };
    expect(finished(done)).toBe(true);
    // Como las de antes de la 0.14.0, que acababan con los regalos.
    expect(finished({ ...done, flags: [] })).toBe(false);
  });

  it('sigue funcionando si el navegador bloquea el guardado', () => {
    const { store, persistent } = openStore(() => { throw new Error('bloqueado'); });
    expect(persistent).toBe(false);
    const full = new SaveManager({ ...store, setItem: () => { throw new Error('lleno'); } }, game);
    expect(full.save(newState(game, 'nora', ''))).toBe(false);
  });
});

it('ajustes dañados vuelven a los normales', () => {
  const store = memoryStore();
  const m = new SaveManager(store, game);
  for (const text of ['{mal', 'null', '{"text":"enorme","sound":"atronador","gestures":"todos"}']) {
    store.setItem(SETTINGS_KEY, text);
    expect(m.loadSettings()).toEqual({ text: 'normal', speed: 'normal', sound: 'normal', music: 'normal', vibration: 'normal', gestures: [] });
  }
  m.saveSettings({ text: 'grande', speed: 'rapida', sound: 'no', music: 'suave', vibration: 'no', gestures: ['drag'] });
  expect(m.loadSettings()).toEqual({ text: 'grande', speed: 'rapida', sound: 'no', music: 'suave', vibration: 'no', gestures: ['drag'] });
  m.saveSettings({ text: 'normal', speed: 'normal', sound: 'suave', music: 'no', vibration: 'normal', gestures: [], language: 'ca' });
  expect(m.loadSettings().language).toBe('ca');
  store.setItem(SETTINGS_KEY, '{"language":"klingon"}');
  expect(m.loadSettings()).not.toHaveProperty('language');
});
