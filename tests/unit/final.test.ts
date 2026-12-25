/** El final, con el guion real. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session } from '../../src/logic/session.ts';

const gifts = game.content.collections[0].items;
const chapter = (flags: string[], inventory: string[] = []) => {
  const state = { ...newState(game, 'nora', 'Copo'), taken: [...gifts, ...inventory], inventory: [...gifts, ...inventory], flags };
  return new Session(game, state).sceneAt({ kind: 'character', id: 'aleix' })?.id;
};

describe('quien acompaña, aunque no se le haya saludado nunca', () => {
  it('da la pista que toca y no cuenta el principio de la historia', () => {
    expect(chapter([])).toBe('pistas.regalos_conseguidos');
    expect(chapter(['invitado'])).toBe('pistas.coger_paquete');
    expect(chapter(['invitado'], ['paquete'])).toBe('pistas.dar_paquete');
    expect(chapter(['invitado', 'fin'])).toBe('pistas.despues_del_final');
  });
});
