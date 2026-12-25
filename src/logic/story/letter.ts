/** La carta de los regalos: qué se sabe de cada uno. */
import type { Game } from '../game.ts';
import type { GameState } from '../save/state.ts';
import { castClauses, holds } from './conditions.ts';
import { COMPANION } from './types.ts';

export interface LetterEntry {
  item: string;
  /** Sin descubrir, visto con quien lo guarda, o ya recogido. */
  status: 'unknown' | 'seen' | 'found';
  art: string;
  room: string;
}

export function readLetter(game: Game, state: GameState): LetterEntry[] {
  const context = game.contextFor(state);
  const name = (id: string) => (id === COMPANION ? game.companionOf(state.hero) : id);
  return game.content.letter.map(({ item, art, room, when }) => ({
    item, art, room,
    status: state.taken.includes(item) ? 'found' : holds(castClauses(when, name), context) ? 'seen' : 'unknown',
  }));
}
