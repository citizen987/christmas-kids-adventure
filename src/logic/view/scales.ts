/** A qué distancias se ve el escenario. Siempre un número entero de píxeles físicos por píxel dibujado: nítido. */
import type { Size } from './camera.ts';

/** Píxeles del escenario que se ven de cerca, más o menos, en el lado corto de la pantalla. */
const SHORT_SIDE = 215;

/** `near` es la de siempre. Pellizcando se puede ir de `far` a `closest`. */
export interface Scales { far: number; near: number; closest: number }

/** `screen`, en píxeles físicos. De lejos se ve casi todo el ancho del escenario. */
export function scalesFor(screen: Size, world: Size): Scales {
  const short = Math.min(screen.w, screen.h);
  const near = Math.max(1, Math.round(short / SHORT_SIDE));
  const fits = Math.ceil(short / Math.min(world.w, world.h));
  return { near, far: Math.max(1, Math.min(near - 1, fits)), closest: near + Math.ceil(near / 2) };
}

/** La distancia nítida más cercana a la que han dejado los dedos. */
export const settled = (scale: number, scales: Scales): number => within(Math.round(scale), scales);

export const within = (scale: number, { far, closest }: Scales): number => Math.min(closest, Math.max(far, scale));
