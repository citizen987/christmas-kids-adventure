import type { Level } from '../sound/types.ts';

/** El navegador no deja elegir la fuerza. Un pulso más corto se nota menos: eso hace «suave». */
const LENGTH: Record<Level, number> = { normal: 1, suave: 0.6, no: 0 };
/** Por debajo, muchos motores ni arrancan. */
const SHORTEST = 15;

/** Los pulsos, al nivel elegido. Los silencios no cambian: son el ritmo. */
export const soften = (pulses: number[], level: Level): number[] =>
  level === 'no' ? [] : pulses.map((ms, i) => (i % 2 ? ms : Math.max(SHORTEST, Math.round(ms * LENGTH[level]))));

export const duration = (pulses: number[]): number => pulses.reduce((sum, ms) => sum + ms, 0);
