/** Las chispas de lo que se puede tocar: dónde salen y cuándo. */
import type { Point } from '../types.ts';
import type { Art } from '../world/cover.ts';

/** `objeto`: tres chispas que lo recorren por turnos; siempre hay una encendida. `mueble`: una sola, más pequeña, que descansa entre medias. */
export type ShineKind = 'objeto' | 'mueble';

/** Una chispa. `corner`: junto a qué punto del dibujo, en partes de su ancho y su alto. `size`: hasta qué dibujo crece. */
interface Spark { corner: readonly [number, number]; from: number; lasts: number; size: number }

/** Segundos que tarda en repetirse. */
export const CYCLE = 2.4;
const SPARKS: Record<ShineKind, readonly Spark[]> = {
  objeto: [
    { corner: [1, 0], from: 0, lasts: 1, size: 5 },
    { corner: [0, 0.35], from: 0.8, lasts: 0.95, size: 4 },
    { corner: [1, 0.8], from: 1.55, lasts: 0.95, size: 4 },
  ],
  mueble: [{ corner: [1, 0], from: 0, lasts: 1.6, size: 4 }],
};

/** Sitio de cada chispa sobre un dibujo apoyado en `at`: siempre en su borde, nunca en una esquina vacía. */
export const shinePlaces = (kind: ShineKind, art: Art, at: Point): Point[] => SPARKS[kind].map(({ corner: [i, j] }) => {
  const { x, y } = nearestPainted(art, i * (art.w - 1), j * (art.h - 1));
  return { x: Math.round(at.x - art.w / 2) + x, y: at.y - art.h + y };
});

/** Dibujo de cada chispa en ese momento, de 1 (un punto) al mayor; 0 si está apagada. Quieta, solo luce la primera. */
export const shineSizes = (kind: ShineKind, time: number, still = false): number[] => SPARKS[kind].map(({ from, lasts, size }, i) => {
  if (still) return i === 0 ? size : 0;
  const age = (((time - from) % CYCLE) + CYCLE) % CYCLE;
  return age >= lasts ? 0 : Math.min(size, 1 + Math.floor(Math.sin((Math.PI * age) / lasts) * size));
});

function nearestPainted({ w, h, painted }: Art, x: number, y: number): Point {
  let best = { x: Math.round(x), y: Math.round(y) };
  let least = Infinity;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const gap = (i - x) ** 2 + (j - y) ** 2;
    if (gap < least && painted(i, j)) [best, least] = [{ x: i, y: j }, gap];
  }
  return best;
}
