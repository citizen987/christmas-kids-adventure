/**
 * Condiciones que entiende el guion, en `si:`. Para añadir otra basta con una entrada aquí:
 * el compilador la reconoce y comprueba sus nombres solo.
 */
import type { GameState } from '../save/state.ts';
import type { ArgKind } from './types.ts';

export interface ConditionContext {
  state: GameState;
  /** Todas las estancias y todos los personajes de esta partida. */
  rooms: string[];
  people: string[];
}

interface Condition {
  arg: ArgKind;
  /** Palabra que significa «todos los que hay». */
  all?: string;
  test: (c: ConditionContext, arg: string) => boolean;
}

export const CONDITIONS: Record<string, Condition> = {
  /** Lleva el objeto encima. */
  tiene: { arg: 'objeto', test: ({ state }, id) => state.inventory.includes(id) },
  /** Una escena anterior dejó puesta esa marca. */
  marca: { arg: 'marca', test: ({ state }, id) => state.flags.includes(id) },
  /** Ya ha salido la escena `capitulo.escena`. */
  vista: { arg: 'escena', test: ({ state }, id) => state.seen.includes(id) },
  /** Ha entrado en la estancia, o en `todas`. */
  visitada: {
    arg: 'estancia', all: 'todas',
    test: ({ state, rooms }, id) => (id === 'todas' ? rooms : [id]).every((r) => state.visitedRooms.includes(r)),
  },
  /** Ha hablado con el personaje, o con `todos`. */
  saludado: {
    arg: 'personaje', all: 'todos',
    test: ({ state, people }, id) => (id === 'todos' ? people : [id]).every((p) => !!state.talks[p]),
  },
};
