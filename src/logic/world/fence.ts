/** De qué piezas está hecha la valla y dónde va cada una. Así la valla tapa a quien está detrás, como los muebles. */
import type { FurnitureDef, MapData } from '../types.ts';
import { defOf } from './things.ts';

/** `x`, `y`: centro de la base. `w`: lo que se ve de un tramo, que se repite a lo ancho. */
export interface FencePiece { art: 'tramo' | 'pilar' | 'pilar_bajo'; x: number; y: number; w: number }

/** Medio pilar: los de las esquinas se apoyan un poco hacia dentro. */
const HALF = 5;
const CORNER = 13;
/** Separación aproximada entre pilares. */
const SPAN = 72;
/** En las vallas de los lados, el primero y el último se apartan de las esquinas. */
const SIDE = { first: 70, step: 62, last: 40 };

/** Las que se ven de lado, sin sus barras, que van en el fondo; las que se ven de frente, enteras y con hueco para el portón. */
export function fencePieces({ size, fences, furniture }: MapData, defs: Record<string, FurnitureDef>): FencePiece[] {
  return fences.flatMap(([x, y, w, h]): FencePiece[] => {
    if (h > w) {
      const pieces: FencePiece[] = [];
      for (let at = y + SIDE.first; at < y + h - SIDE.last; at += SIDE.step) pieces.push({ art: 'pilar_bajo', x: x + HALF, y: at, w: HALF * 2 });
      return pieces;
    }
    const base = y + h;
    if (w < SPAN) {
      return [{ art: 'tramo', x: x + w / 2, y: base, w }, { art: 'pilar', x: x < size.w / 2 ? x + CORNER : x + w - CORNER, y: base, w: HALF * 2 }];
    }
    // Un mueble apoyado en la línea de la valla la abre: es el portón.
    const gates = furniture.filter((f) => f.y === base && f.x > x && f.x < x + w).sort((a, b) => a.x - b.x);
    const ends = [x + HALF, ...gates.flatMap((f) => { const half = defOf(f, defs).w / 2; return [f.x - half, f.x + half]; }), x + w - HALF];
    const pieces: FencePiece[] = [];
    for (let i = 0; i < ends.length; i += 2) {
      const [from, to] = [ends[i], ends[i + 1]];
      const n = Math.max(1, Math.round((to - from) / SPAN));
      const posts = Array.from({ length: n + 1 }, (_, k) => Math.round(from + (k * (to - from)) / n));
      posts.forEach((post, k) => {
        if (k > 0) pieces.push({ art: 'tramo', x: (posts[k - 1] + post) / 2, y: base, w: post - posts[k - 1] });
        pieces.push({ art: 'pilar', x: post, y: base, w: HALF * 2 });
      });
    }
    return pieces;
  });
}
