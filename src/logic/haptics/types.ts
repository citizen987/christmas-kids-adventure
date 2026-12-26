/** Forma de las vibraciones ya compiladas. Se escriben en `data/vibraciones.yaml`. */
import type { Cue } from '../sound/types.ts';

/** Momentos que se notan en la mano y no tienen un sonido propio con su nombre. */
export const TOUCHES = ['contesta', 'encaja', 'llaman', 'muestra'] as const;
export type Moment = Cue | (typeof TOUCHES)[number];

export interface Pattern {
  /** De 1 a 3. */
  importance: number;
  /** Milésimas que vibra, que calla, que vibra… Empieza y acaba vibrando. */
  pulses: number[];
}

export interface HapticData {
  patterns: Record<string, Pattern>;
  /** Patrón de cada momento. Los que no están no vibran. */
  moments: Partial<Record<Moment, string>>;
}
