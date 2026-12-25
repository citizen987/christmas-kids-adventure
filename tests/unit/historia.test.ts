/** Partidas completas al azar con el guion real. Si algo falla, el mensaje cuenta la partida paso a paso. */
import { expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { explore } from './jugador.ts';

it('en cualquier orden se llega al final, nadie se queda atascado y salen todas las escenas', () => {
  expect(explore(game)).toEqual([]);
}, 120_000);
