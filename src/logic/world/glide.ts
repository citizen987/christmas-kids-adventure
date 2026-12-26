/**
 * Patinar: cómo cambia la velocidad sobre el hielo. Nunca saca a nadie de su camino, así que se llega
 * justo a donde se ha tocado. Todo va en píxeles de camino y no en segundos: vale para cualquier velocidad.
 */
import type { Point } from '../types.ts';
import type { World } from './world.ts';

/** Veces la velocidad de andar: la mayor que se coge y la que queda al llegar. */
const TOP = 1.4;
const END = 0.5;
/** Lo que se gana, lo que se frena y lo que se pierde al salir del hielo, por píxel andado. */
const PUSH = 0.02;
const BRAKE = 0.03;
const MELT = 0.04;
/** Lo que se sigue de frente al cambiar de idea, y cada cuánto se comprueba la curva. */
const DRIFT = 14;
const CHORD = 4;
/** Con menos giro que este (coseno), no merece la pena la curva. */
const STRAIGHT = 0.97;

/** Se da impulso, o ya se deja llevar hasta parar. */
export type Skating = 'pushes' | 'coasts';

export class Glide {
  /** Velocidad de ahora, en veces la de andar. */
  ratio = 1;
  skating?: Skating;

  /** Avanza lo que se andaría en `px`. `left`: camino que queda. Devuelve la velocidad. */
  advance(px: number, onIce: boolean, left: number): number {
    if (!onIce) {
      this.skating = undefined;
      this.ratio = Math.max(1, this.ratio - MELT * px);
      return this.ratio;
    }
    const pushed = Math.min(TOP, Math.sqrt(this.ratio ** 2 + 2 * PUSH * px));
    const brake = Math.sqrt(END ** 2 + 2 * BRAKE * left);
    this.skating = brake < pushed ? 'coasts' : 'pushes';
    this.ratio = Math.min(pushed, brake);
    return this.ratio;
  }

  stop(): void {
    this.ratio = 1;
    this.skating = undefined;
  }
}

/**
 * Quien ya patina no gira en seco: el primer tramo de `path` se vuelve una curva que sale en la dirección
 * que llevaba, `way`. Acaba en el mismo sitio. Si no cabe, se queda como estaba.
 */
export function bend(world: World, from: Point, way: Point, path: Point[]): Point[] {
  const [to, ...rest] = path;
  if (!to) return path;
  const gap = Math.hypot(to.x - from.x, to.y - from.y);
  if (gap < CHORD || ((to.x - from.x) * way.x + (to.y - from.y) * way.y) / gap > STRAIGHT) return path;
  for (const drift of [DRIFT, DRIFT / 2]) {
    const reach = Math.min(drift, gap / 2);
    const via = { x: from.x + way.x * reach, y: from.y + way.y * reach };
    const n = Math.ceil((gap + reach) / CHORD);
    const curve = Array.from({ length: n }, (_, i): Point => {
      const t = (i + 1) / n;
      const at = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c;
      return i === n - 1 ? to : { x: at(from.x, via.x, to.x), y: at(from.y, via.y, to.y) };
    });
    if (curve.every((p, i) => world.clearLine(curve[i - 1] ?? from, p))) return [...curve, ...rest];
  }
  return path;
}
