import type { Game } from '../game.ts';
import { readLetter } from '../story/letter.ts';
import type { Facing, Point } from '../types.ts';

/** Al subirla, añade la migración en `parse.ts` y un test con una partida antigua. */
export const SAVE_VERSION = 6;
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
  /** Última escena con pistas y cuántas se han pedido. */
  hint: { id: string; calls: number } | null;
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
    hint: null,
    finished: false,
  };
}

export interface Count { done: number; total: number }

/** Lo que se lleva hecho y lo que queda. */
export function progress(game: Game, state: GameState) {
  const { map, collections } = game.content;
  const people = game.peopleFor(state.hero);
  const letter = readLetter(game, state);
  return {
    rooms: { done: map.rooms.filter((r) => state.visitedRooms.includes(r.id)).length, total: map.rooms.length },
    people: { done: people.filter((id) => state.talks[id]).length, total: people.length },
    letter,
    /** Solo las empezadas o de las que ya se sabe algo, para no desvelar las demás. */
    collections: collections
      .map(({ id, items }) => ({ id, icon: map.items.find((i) => i.id === items[0])?.look ?? items[0], done: items.filter((i) => state.inventory.includes(i)).length, total: items.length }))
      .filter((c) => c.done > 0 || letter.some((l) => l.status !== 'unknown' && collections.find(({ id }) => id === c.id)!.items.includes(l.item))),
  };
}

/** Lo que se puede elegir para usarlo: lo de las colecciones solo se cuenta. */
export function usable(game: Game, state: GameState): string[] {
  return state.inventory.filter((id) => !game.content.collections.some((c) => c.items.includes(id)));
}
