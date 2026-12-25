import type { Game } from '../game.ts';
import type { Facing, Point } from '../types.ts';
import { newState, SAVE_VERSION, type GameState } from './state.ts';

const FACINGS: readonly Facing[] = ['down', 'up', 'left', 'right'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Los nombres que siguen existiendo, sin repetir y en el orden en que se guardaron. */
const knownIds = (v: unknown, known: string[]): string[] =>
  Array.isArray(v) ? [...new Set(v)].filter((id) => known.includes(id)) : [];

/**
 * Convierte datos desconocidos en una partida válida. Lo que falta, no encaja o ya no
 * existe en el guion se sustituye por su valor inicial. Devuelve `null` si no hay nada que salvar.
 */
export function parseState(raw: unknown, game: Game): GameState | null {
  if (!isRecord(raw)) return null;
  const { version } = raw;
  if (typeof version !== 'number' || version < 1 || version > SAVE_VERSION) return null;
  const hero = game.heroes.find((h) => h === raw.hero);
  if (!hero) return null;
  const story = game.storyFor(hero);
  const state = newState(game, hero, raw.heroName);

  state.facing = FACINGS.find((f) => f === raw.facing) ?? 'down';
  state.visitedRooms = knownIds(raw.visitedRooms, game.content.map.rooms.map((r) => r.id));
  if (isRecord(raw.talks)) {
    for (const id of game.peopleFor(hero)) {
      const n = raw.talks[id];
      if (typeof n === 'number' && Number.isInteger(n) && n > 0) state.talks[id] = n;
    }
  }
  const { items } = game.content;
  state.inventory = knownIds(raw.inventory, items);
  state.taken = items.filter((id) => state.inventory.includes(id) || knownIds(raw.taken, items).includes(id));
  state.seen = knownIds(raw.seen, story.scenes.map((s) => s.id));
  state.flags = knownIds(raw.flags, story.scenes.flatMap((s) => s.effects.filter((e) => e.op === 'marcar').map((e) => e.arg)));
  // Desde la versión 6. Sin ello, o si la escena ya no existe, se empieza por la pista más vaga.
  const hinted = isRecord(raw.hint) && story.scenes.find((s) => s.hints && s.id === (raw.hint as { id?: unknown }).id);
  if (hinted) {
    const { calls } = raw.hint as { calls?: unknown };
    if (typeof calls === 'number' && Number.isInteger(calls) && calls > 0) state.hint = { id: hinted.id, calls: Math.min(calls, hinted.hints!.length + 1) };
  }
  // Hasta la versión 4 solo se contaban las charlas: cada una equivale a un saludo visto.
  // Las escenas con condiciones son de puzles que aún no existían: darlas por vistas los dejaría sin salida.
  if (version < 5) {
    for (const [id, times] of Object.entries(state.talks)) {
      state.seen.push(...story.on({ on: 'hablar', id }).filter((s) => !s.repeat && s.when.length === 0).slice(0, times).map((s) => s.id));
    }
  }
  // Versiones 1 a 3: la casa era otra. Se conserva todo menos la posición y el final,
  // porque las estancias por visitar han cambiado.
  const sameHouse = version >= 4;
  // La posición va al final: lo que hay en medio depende de todo lo demás.
  if (sameHouse && isRecord(raw.pos)) {
    const world = game.worldFor(state);
    const { x, y } = raw.pos as unknown as Point;
    if (Number.isInteger(x) && Number.isInteger(y) && world.isFree({ x, y }) && world.roomAt({ x, y })) state.pos = { x, y };
  }
  // Si el final pide ahora algo más, como un regalo nuevo, la partida vuelve a estar por terminar.
  state.finished = sameHouse && raw.finished === true && story.isOver(game.contextFor(state));
  return state;
}
