import type { Game } from '../game.ts';
import type { Facing, Point } from '../types.ts';
import type { World } from '../world/world.ts';

/** Al subirla, añade la migración en `parse.ts` y un test con una partida antigua. */
export const SAVE_VERSION = 5;
export const MAX_NAME_LENGTH = 12;

export interface GameState {
  version: number;
  hero: string;
  heroName: string;
  pos: Point;
  facing: Facing;
  visitedRooms: string[];
  /** Veces que se ha hablado con cada personaje. */
  talks: Record<string, number>;
  /** Objetos retirados del escenario, aunque ya se hayan gastado. */
  taken: string[];
  inventory: string[];
  /** Escenas del guion que ya han salido. */
  seen: string[];
  /** Lo que han ido apuntando las escenas con `marcar`. */
  flags: string[];
  finished: boolean;
}

export function cleanName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const text = raw.replace(/[\p{C}{}]/gu, '').replace(/\s+/g, ' ').trim();
  return Array.from(text).slice(0, MAX_NAME_LENGTH).join('').trim() || fallback;
}

export function newState(game: Game, hero: string, name: unknown): GameState {
  return {
    version: SAVE_VERSION,
    hero,
    heroName: cleanName(name, game.defaultName(hero)),
    pos: { ...game.content.map.spawn },
    facing: 'down',
    visitedRooms: [],
    talks: {},
    taken: [],
    inventory: [],
    seen: [],
    flags: [],
    finished: false,
  };
}

export function progress(world: World, state: GameState) {
  return {
    rooms: state.visitedRooms.length,
    totalRooms: world.map.rooms.length,
    people: world.characters.filter((c) => state.talks[c.id]).length,
    totalPeople: world.characters.length,
  };
}
