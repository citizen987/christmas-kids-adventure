import type { Facing, HeroId, Point } from './types';
import { HEROES } from './types';
import type { World } from './world';

export const SAVE_VERSION = 4;
export const MAX_NAME_LENGTH = 12;
export const DEFAULT_NAMES: Record<HeroId, string> = { aleix: 'Aleix', nora: 'Nora' };
const FACINGS: readonly Facing[] = ['down', 'up', 'left', 'right'];

export interface GameState {
  version: number;
  hero: HeroId;
  heroName: string;
  pos: Point;
  facing: Facing;
  visitedRooms: string[];
  /** Veces que se ha hablado con cada personaje. */
  talks: Record<string, number>;
  /** Objetos retirados del escenario, aunque ya se hayan gastado. */
  taken: string[];
  inventory: string[];
  finished: boolean;
}

export function cleanName(raw: unknown, hero: HeroId): string {
  if (typeof raw !== 'string') return DEFAULT_NAMES[hero];
  const text = raw.replace(/[\p{C}{}]/gu, '').replace(/\s+/g, ' ').trim();
  return Array.from(text).slice(0, MAX_NAME_LENGTH).join('').trim() || DEFAULT_NAMES[hero];
}

export function newGame(world: World, hero: HeroId, name: string): GameState {
  return {
    version: SAVE_VERSION,
    hero,
    heroName: cleanName(name, hero),
    pos: { ...world.map.spawn },
    facing: 'down',
    visitedRooms: [],
    talks: {},
    taken: [],
    inventory: [],
    finished: false,
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const knownIds = (v: unknown, known: string[]): string[] =>
  Array.isArray(v) ? known.filter((id) => v.includes(id)) : [];

/**
 * Convierte datos desconocidos en una partida válida. Lo que falta o no encaja
 * se sustituye por su valor inicial. Devuelve `null` si no hay nada que salvar.
 */
export function parseState(raw: unknown, worldFor: (hero: HeroId) => World): GameState | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.version !== 'number' || raw.version < 1 || raw.version > SAVE_VERSION) return null;
  const hero = HEROES.find((h) => h === raw.hero);
  if (!hero) return null;
  const world = worldFor(hero);
  const state = newGame(world, hero, cleanName(raw.heroName, hero));

  // Versiones 1 a 3: la casa era otra. Se conserva todo menos la posición y el final,
  // porque las estancias por visitar han cambiado.
  const sameHouse = raw.version >= 4;
  if (sameHouse && isRecord(raw.pos)) {
    const { x, y } = raw.pos as unknown as Point;
    if (Number.isInteger(x) && Number.isInteger(y) && world.isFree({ x, y })) state.pos = { x, y };
  }
  state.facing = FACINGS.find((f) => f === raw.facing) ?? 'down';
  state.visitedRooms = knownIds(raw.visitedRooms, world.map.rooms.map((r) => r.id));
  if (isRecord(raw.talks)) {
    for (const { id } of world.characters) {
      const n = raw.talks[id];
      if (typeof n === 'number' && Number.isInteger(n) && n > 0) state.talks[id] = n;
    }
  }
  const items = world.map.items.map((i) => i.id);
  state.inventory = knownIds(raw.inventory, items);
  state.taken = items.filter((id) => state.inventory.includes(id) || knownIds(raw.taken, items).includes(id));
  state.finished = sameHouse && raw.finished === true;
  return state;
}

export function progress(world: World, state: GameState) {
  const rooms = state.visitedRooms.length;
  const people = world.characters.filter((c) => state.talks[c.id]).length;
  const totalRooms = world.map.rooms.length;
  const totalPeople = world.characters.length;
  return { rooms, totalRooms, people, totalPeople, complete: rooms === totalRooms && people === totalPeople };
}
