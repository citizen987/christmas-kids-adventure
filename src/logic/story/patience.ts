/** Nota si quien juega lleva un rato sin avanzar. */
import type { GameState } from '../save/state.ts';

/** Segundos de juego sin que pase nada nuevo. */
export const PATIENCE = 75;

/** Cuántas cosas han pasado. Crece con cualquier avance: hasta un chiste nuevo cuenta. */
const advances = (s: GameState) => s.seen.length + s.flags.length + s.taken.length + s.visitedRooms.length;

export class Patience {
  private waited = 0;
  private last = -1;
  /** Se ha avisado y aún no ha servido de nada. */
  stuck = false;

  /** Deja pasar el tiempo. Devuelve si toca avisar: la primera vez y, si se ignora, cada `PATIENCE`. */
  wait(seconds: number, state: GameState): boolean {
    const now = advances(state);
    if (now !== this.last || state.finished) {
      this.last = now;
      this.reset();
      return false;
    }
    this.waited += seconds;
    if (this.waited < PATIENCE) return false;
    this.waited = 0;
    return this.stuck = true;
  }

  reset(): void {
    this.waited = 0;
    this.stuck = false;
  }
}
