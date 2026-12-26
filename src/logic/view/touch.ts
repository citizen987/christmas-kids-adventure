/**
 * A qué se refiere un dedo. Cada cosa llega un poco más allá de su dibujo, y entre dos que llegan gana la
 * más cercana: las zonas crecen cuanto pueden y nunca se pisan. Todo en píxeles de la página, da igual la distancia.
 */
import type { Point } from '../types.ts';
import type { Art } from '../world/cover.ts';

/** Zona mínima, por pequeño que sea el dibujo. */
export const MIN_TOUCH = 44;
/** Lo que llega cada cosa más allá de su dibujo, en terreno libre. */
export const REACH = 16;
/** Lo que llega algo pequeño sobre un mueble que también contesta: lo de encima se quiere tocar antes. */
const OVER = 8;
/** Ventaja de un objeto sobre la persona de al lado, que es mucho mayor y se puede tocar en otra parte. */
const HEAD_START = 6;
/** Lo que se puede fallar en el borde de un dibujo, en píxeles del escenario. */
const EDGE = 3;

export interface Touchable<T> {
  what: T;
  /** Distancia del punto al dibujo, o infinito si pasa de `max`. */
  gap: (p: Point, max: number) => number;
  center: Point;
  /** `suelo`: alfombras y puertas, que casi siempre se tocan para andar. */
  kind: 'persona' | 'objeto' | 'mueble' | 'suelo';
  /** Lo que está delante, más alto. */
  depth: number;
  /** ¿Llega más allá de la zona mínima? No, desde otra estancia ni antes de descubrirlo. */
  reaches: boolean;
}

/** `zoom`: píxeles de la página por píxel del escenario. `open`: el dedo no está sobre otra cosa. */
export function pick<T>(p: Point, zoom: number, things: readonly Touchable<T>[], open: boolean): T | undefined {
  const min = MIN_TOUCH / 2 / zoom;
  const max = Math.max(EDGE, REACH / zoom, Math.SQRT2 * min);
  const near = things.map((it) => ({
    ...it,
    gap: it.gap(p, max),
    off: Math.hypot(p.x - it.center.x, p.y - it.center.y),
    least: Math.abs(p.x - it.center.x) <= min && Math.abs(p.y - it.center.y) <= min,
  }));
  const far = (it: (typeof near)[number]) => it.gap - (it.kind === 'objeto' ? HEAD_START / zoom : 0);
  const closest = (list: typeof near) => list.sort((a, b) => (far(a) === far(b) ? a.off - b.off : far(a) - far(b)))[0]?.what;
  const under = near.filter((it) => it.gap <= EDGE);
  return closest(near.filter((it) => (it.kind === 'persona' || it.kind === 'objeto') && (it.least || it.gap <= Math.max(EDGE, OVER / zoom))))
    ?? under.filter((it) => it.kind === 'mueble').sort((a, b) => b.depth - a.depth)[0]?.what
    ?? closest(near.filter((it) => it.kind !== 'suelo' && (it.least || (open && it.reaches && it.gap <= REACH / zoom))))
    ?? under.filter((it) => it.kind === 'suelo').sort((a, b) => b.depth - a.depth)[0]?.what;
}

/** Distancia a un dibujo apoyado en el centro de su base. `flip`: en espejo. */
export function gapTo({ w, h, painted }: Art, base: Point, flip = false): Touchable<unknown>['gap'] {
  return (p, max) => {
    const x = Math.round(p.x - base.x + w / 2);
    const y = Math.round(p.y - base.y + h);
    const r = Math.ceil(max);
    if (x < -r || y < -r || x >= w + r || y >= h + r) return Infinity;
    let best = Infinity;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const gap = Math.hypot(i, j);
      if (gap < best && gap <= max && painted(flip ? w - 1 - x - i : x + i, y + j)) best = gap;
    }
    return best;
  };
}

/** Distancia a algo redondo. */
export const gapToDisc = (center: Point, radius: number): Touchable<unknown>['gap'] => (p, max) => {
  const gap = Math.max(0, Math.hypot(p.x - center.x, p.y - center.y) - radius);
  return gap <= max ? gap : Infinity;
};
