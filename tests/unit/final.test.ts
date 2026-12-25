/** El final, con el guion real. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session } from '../../src/logic/session.ts';
import { go } from './ayudas.ts';

const gifts = game.content.collections[0].items;
const chapter = (flags: string[], inventory: string[] = []) => {
  const state = { ...newState(game, 'nora', 'Copo'), taken: [...gifts, ...inventory], inventory: [...gifts, ...inventory], flags };
  return new Session(game, state).sceneAt({ kind: 'character', id: 'aleix' })?.id;
};

describe('las pelusas', () => {
  const tufts = game.content.collections[1].items;
  const talk = (state: object, id: string) => new Session(game, { ...newState(game, 'nora', 'Copo'), ...state }).sceneAt({ kind: 'character', id })?.id;
  const done = () => ({ taken: [...gifts, ...tufts], inventory: [...gifts, ...tufts], flags: ['invitado', 'fin'] });

  it('devolverlas después del final trae al Pelusín, y antes no', () => {
    expect(talk({ ...done(), flags: ['invitado'], seen: ['final.confesion'] }, 'peluson')).toBe('final.peluson_en_la_mesa');
    expect(talk({ ...done(), flags: [] }, 'peluson')).toBe('final.confesion');
    const s = new Session(game, { ...newState(game, 'nora', 'Copo'), ...done(), pos: { x: 482, y: 347 }, visitedRooms: ['comedor'], finished: true });
    const pet = () => s.world.map.furniture.find((f) => f.type === 'pelusin')!;
    expect(pet().hidden).toBe(true);
    go(s, { kind: 'character', id: 'peluson' });
    expect(pet().hidden).toBeFalsy();
    expect(s.world.isFree(s.state.pos)).toBe(true);
    expect(talk(s.state, 'damian')).toBe('pelusas.damian_doce');
    expect(talk(s.state, 'peluson')).toBe('pelusas.peluson_con_pelusin');
  });

  it('la pista habla de la primera que falta, en su estancia', () => {
    const places = ['dorm_ninos', 'dorm_padres', 'dorm_abuelos', 'dorm_tios', 'sala_juegos', 'recibidor', 'salon', 'jardin', 'piscina', 'caseta'];
    const world = game.worldFor(newState(game, 'nora', 'Copo'));
    expect(tufts.map((id) => world.roomAt(world.map.items.find((i) => i.id === id)!)?.id)).toEqual(places);
    const seen = ['pelusas.pista_empezar'];
    const hints = tufts.map((id) => talk({ ...done(), seen, inventory: done().inventory.filter((i) => i !== id) }, 'aleix'));
    expect(hints).toEqual(['ninos', 'padres', 'abuelos', 'tios', 'juegos', 'recibidor', 'salon', 'jardin', 'piscina', 'cabana'].map((n) => `pelusas.queda_${n}`));
  });
});

describe('quien acompaña, aunque no se le haya saludado nunca', () => {
  it('da la pista que toca y no cuenta el principio de la historia', () => {
    expect(chapter([])).toBe('pistas.regalos_conseguidos');
    expect(chapter(['invitado'])).toBe('pistas.coger_paquete');
    expect(chapter(['invitado'], ['paquete'])).toBe('pistas.dar_paquete');
    expect(chapter(['invitado', 'fin'])).toBe('pelusas.pista_empezar');
  });
});
