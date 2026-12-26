/**
 * El móvil solo tiene un motor: cada vibración corta a la anterior. Aquí se decide cuál pasa,
 * para que cerrar una carta no se coma un premio ni dos toques seguidos se hagan zumbido.
 */
import type { Pattern } from './types.ts';
import { duration } from './pattern.ts';

/** Milésimas de descanso, como mínimo, entre el final de una y la siguiente de su importancia o menos. */
const REST = 60;

export class Turn {
  private importance = 0;
  private until = -Infinity;

  /** ¿Puede empezar ahora? Si puede, se queda el turno. `now`, en milésimas. */
  take({ importance, pulses }: Pattern, now: number): boolean {
    if (now < this.until + REST && importance <= this.importance) return false;
    this.importance = importance;
    this.until = now + duration(pulses);
    return true;
  }
}
