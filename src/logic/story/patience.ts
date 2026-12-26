/** Nota si quien juega lleva un rato sin avanzar. */
import type { GameState } from '../save/state.ts';
import type { Content } from '../types.ts';
import type { Clause } from './types.ts';

/** Segundos de juego sin que avance la historia. */
export const PATIENCE = 75;

/** Escenas por las que pregunta alguna condición. */
const asked = (clauses: Clause[]): string[] => clauses.flatMap((c) => (c.any ? asked(c.any) : c.op === 'vista' ? [c.arg] : []));

/**
 * Cuenta lo que hace avanzar la historia. Los chistes de los muebles, los saludos y las colecciones
 * opcionales, como las pelusas, no: quien se entretiene con ellos puede estar igual de perdido.
 */
export function storyProgress({ story, casefile, collections }: Content): (s: GameState) => number {
  const key = new Set([...story.scenes.flatMap((s) => asked(s.when)), ...asked(casefile?.when ?? []), ...(casefile?.entries.flatMap((e) => asked(e.found)) ?? [])]);
  const optional = new Set(casefile ? collections.filter((c) => c.id !== casefile.collection).flatMap((c) => c.items) : []);
  return (s) => s.seen.filter((id) => key.has(id)).length + s.taken.filter((id) => !optional.has(id)).length + s.flags.length + s.visitedRooms.length;
}

export class Patience {
  private waited = 0;
  private last = -1;
  private readonly progress: (s: GameState) => number;
  /** Se ha avisado y aún no ha servido de nada. */
  stuck = false;

  constructor(content: Content) {
    this.progress = storyProgress(content);
  }

  /** Deja pasar el tiempo. Devuelve si toca avisar: la primera vez y, si se ignora, cada `PATIENCE`. */
  wait(seconds: number, state: GameState): boolean {
    const now = this.progress(state);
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
