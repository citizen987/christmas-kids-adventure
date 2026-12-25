import type { Level } from '../logic/sound/types.ts';

/** Lo que multiplica cada volumen que se puede elegir. */
export const GAIN: Record<Level, number> = { normal: 1, suave: 0.35, no: 0 };
