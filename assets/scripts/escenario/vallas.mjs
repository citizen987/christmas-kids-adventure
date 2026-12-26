/** Verja del jardín. Sus piezas van sueltas, para que tapen a quien está detrás; en el fondo quedan las sombras y las barras de los lados. */
import { fencePieces } from '../../../src/logic/world/fence.ts';
import { Lienzo } from '../lienzo.mjs';
import { M, cojin, tono } from '../volumen.mjs';
import { oscurecer } from './luces.mjs';
import { huecos, mapa, W, H } from './plano.mjs';

/** Pilar de piedra con nieve encima. */
const pilar = (alto) => {
  const v = new Lienzo(20, alto + 10);
  for (let j = 0; j < alto; j += 6) for (let i = -((j / 6) % 2) * 4; i < 14; i += 8) {
    for (let b = 0; b < 6 && j + b < alto; b++) for (let a = 0; a < 8; a++) if (i + a >= 0 && i + a < 14) v.px(3 + i + a, 8 + j + b, a === 7 || b === 5 ? M.piedra[0] : tono(M.piedra, 0.72 - 0.035 * (i + a) + (a === 0 || b === 0 ? 0.22 : 0), a, b, 0.2));
  }
  v.rect(2, 8, 16, 2, M.piedra[4]).rect(2, 10, 16, 1, M.piedra[0]);
  cojin(v, 1, 1, 18, 8, 4, M.nieve, 4, 0.15);
  return v.outline('#2c1624');
};

/** Barrotes de hierro sobre un murete nevado. Se recorta a lo que mida cada tramo. */
const tramo = () => {
  const [w, h] = [96, 30];
  const c = new Lienzo(w, h);
  for (let y = 0; y < h - 7; y++) for (let x = 1; x < w; x += 6) c.px(x, y, M.hierro[5]).px(x + 1, y, M.hierro[3]).px(x + 2, y, M.hierro[0]);
  for (const y of [4, 18]) c.rect(0, y, w, 1, M.hierro[5]).rect(0, y + 1, w, 1, M.hierro[2]).rect(0, y + 2, w, 1, M.hierro[0]);
  for (let x = 0; x < w; x++) for (let j = 0; j < 8; j++) c.px(x, h - 8 + j, j < 3 ? tono(M.nieve, 0.95 - j * 0.12, x, j) : M.piedra[x % 12 === 0 || j === 7 ? 0 : j === 3 ? 1 : x % 12 === 1 ? 4 : 3]);
  return c;
};

export const vallas = () => ({ pilar: pilar(30), pilar_bajo: pilar(24), tramo: tramo() });

/** Lo que queda en el suelo. */
export function pieDeValla(c) {
  for (const [a, b, w, h] of mapa.fences.filter(([, , w, h]) => h > w)) {
    for (let y = b; y < b + h; y++) if (a + 9 < W) { c.px(a + 3, y, M.hierro[0]).px(a + 4, y, M.hierro[5]).px(a + 5, y, M.hierro[3]).px(a + 6, y, M.hierro[1]); oscurecer(c, a + 7, y, 0.75); oscurecer(c, a + 8, y, 0.8); }
  }
  for (const { art, x, y, w } of fencePieces(mapa, huecos)) {
    if (art === 'tramo') { for (let i = Math.ceil(x - w / 2); i < x + w / 2; i++) for (let j = 0; j < 5; j++) if (y + j < H) oscurecer(c, i, y + j, 0.78); }
    else for (let j = 0; j < 7; j++) for (let i = 0; i < 20 - j; i++) if (x - 4 + i < W && y - 3 + j < H) oscurecer(c, x - 4 + i, y - 3 + j, 0.75);
  }
}
