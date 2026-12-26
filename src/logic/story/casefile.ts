/** Qué se sabe del caso en un momento de la partida. */
import type { Game } from '../game.ts';
import type { GameState } from '../save/state.ts';
import { castClauses, holds } from './conditions.ts';
import { COMPANION, type Clause } from './types.ts';

/** Sin noticias, descubierto, ya se puede coger y recuperado. */
export type Status = 'lost' | 'found' | 'free' | 'back';
export interface CaseSheet {
  collection: string;
  /** `art`, la viñeta: solo si se sabe dónde está y aún no se ha recuperado. */
  entries: { item: string; status: Status; art?: string }[];
  /** Qué nota va al pie, desde 1. */
  note: number;
}

/** ¿Se acaba de averiguar dónde está algo? Que la hoja se abra o que se recupere un regalo no cuenta. */
export const isDiscovery = (before: CaseSheet | undefined, after: CaseSheet | undefined): boolean =>
  !!before && !!after?.entries.some((e, i) => (e.status === 'found' || e.status === 'free') && before.entries[i].status === 'lost');

/** La hoja, o nada si todavía no hay caso. */
export function caseSheet(game: Game, state: GameState): CaseSheet | undefined {
  const { casefile } = game.content;
  if (!casefile) return undefined;
  const context = game.contextFor(state);
  const companion = game.companionOf(state.hero);
  const now = (when: Clause[]) => holds(castClauses(when, (id) => (id === COMPANION ? companion : id)), context);
  if (!now(casefile.when)) return undefined;
  const { items } = game.worldFor(state).map;
  return {
    collection: casefile.collection,
    entries: casefile.entries.map(({ item, found, art, looks, freeArt }) => {
      if (state.inventory.includes(item)) return { item, status: 'back' };
      if (items.some((i) => i.id === item && !i.hidden)) return { item, status: 'free', art: freeArt };
      return now(found) ? { item, status: 'found', art: looks.find((l) => now(l.when))?.art ?? art } : { item, status: 'lost' };
    }),
    note: casefile.notes.findIndex(now) + 1,
  };
}
