/**
 * Condiciones que entiende el guion, en `si:`. Para añadir otra basta con una entrada aquí:
 * el compilador la reconoce y comprueba sus nombres solo.
 */
import type { GameState } from '../save/state.ts';
import type { ArgKind, Clause } from './types.ts';

export interface ConditionContext {
  state: GameState;
  /** Todas las estancias y todos los personajes de esta partida. */
  rooms: string[];
  people: string[];
  /** Objetos de cada colección. */
  collections: Record<string, string[]>;
}

interface Condition {
  arg: ArgKind;
  /** Palabra que significa «todos los que hay». */
  all?: string;
  /** Admite `[nombre, cuántos]`. */
  counts?: boolean;
  test: (c: ConditionContext, arg: string, count?: number) => boolean;
}

export const CONDITIONS: Record<string, Condition> = {
  /** Lleva el objeto encima. */
  tiene: { arg: 'objeto', test: ({ state }, id) => state.inventory.includes(id) },
  /** Ha reunido toda la colección, o al menos `count`. */
  coleccion: {
    arg: 'coleccion', counts: true,
    test: ({ state, collections }, id, count) => collections[id].filter((i) => state.inventory.includes(i)).length >= (count ?? collections[id].length),
  },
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

/** La única condición que contiene a otras: `{alguna: [{…}, {…}]}`. */
export const ANY_OF = 'alguna';

/** ¿Se cumplen todas? */
export function holds(clauses: Clause[], context: ConditionContext): boolean {
  return clauses.every(({ op, arg, not, count, any }) =>
    (any ? any.some((c) => holds([c], context)) : CONDITIONS[op].test(context, arg, count)) !== !!not);
}

/** Cambia los papeles («acompanante») por quien los hace en esta partida. */
export function castClauses(clauses: Clause[], name: (id: string) => string): Clause[] {
  return clauses.map((c) => {
    if (c.any) return { ...c, any: castClauses(c.any, name) };
    return CONDITIONS[c.op].arg === 'personaje' ? { ...c, arg: name(c.arg) } : c;
  });
}
