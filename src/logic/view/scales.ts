/** A qué distancias se ve el escenario. Siempre un número entero de píxeles físicos por píxel dibujado: nítido. */
import type { Size } from './camera.ts';

/** Píxeles del escenario que se ven de cerca, más o menos, en el lado corto de la pantalla. */
const SHORT_SIDE = 215;

export interface Scales { near: number; far: number }

/** `screen`, en píxeles físicos. De lejos se ve casi todo el ancho del escenario. */
export function scalesFor(screen: Size, world: Size): Scales {
  const short = Math.min(screen.w, screen.h);
  const near = Math.max(1, Math.round(short / SHORT_SIDE));
  const fits = Math.ceil(short / Math.min(world.w, world.h));
  return { near, far: Math.max(1, Math.min(near - 1, fits)) };
}
