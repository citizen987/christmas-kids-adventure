/**
 * Efectos que entiende el guion, en `hace:`. Para añadir otro basta con una entrada aquí.
 * Cada uno cambia la partida y devuelve lo que haya que enseñar.
 */
import type { GameState } from '../save/state.ts';
import type { ArgKind } from './types.ts';

export type StoryEvent = { type: 'gained'; id: string } | { type: 'lost'; id: string };

interface Effect {
  arg: ArgKind;
  run: (state: GameState, arg: string) => StoryEvent[];
}

export const EFFECTS: Record<string, Effect> = {
  /** Pone el objeto en el inventario y, si estaba en el escenario, lo retira. */
  dar: {
    arg: 'objeto',
    run: (state, id) => {
      if (state.inventory.includes(id)) return [];
      if (!state.taken.includes(id)) state.taken.push(id);
      state.inventory.push(id);
      return [{ type: 'gained', id }];
    },
  },
  /** Quita el objeto del inventario. */
  quitar: {
    arg: 'objeto',
    run: (state, id) => {
      if (!state.inventory.includes(id)) return [];
      state.inventory = state.inventory.filter((i) => i !== id);
      return [{ type: 'lost', id }];
    },
  },
  /** Recuerda que algo ha pasado, para usarlo en `si: [{marca: …}]`. */
  marcar: {
    arg: 'marca',
    run: (state, id) => {
      if (!state.flags.includes(id)) state.flags.push(id);
      return [];
    },
  },
};
