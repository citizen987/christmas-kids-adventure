/** Verja del jardín. */
import { Lienzo } from '../lienzo.mjs';
import { M, cojin, tono } from '../volumen.mjs';
import { oscurecer, pegar } from './luces.mjs';
import { mapa, W, H } from './plano.mjs';

/** Verja de hierro entre pilares de piedra con nieve encima. */
export function vallas(c) {
  const pilar = (x, y, alto) => {
    for (let j = 0; j < 7; j++) for (let i = 0; i < 20 - j; i++) if (x - 4 + i < W && y - 3 + j < H) oscurecer(c, x - 4 + i, y - 3 + j, 0.75);
    const v = new Lienzo(20, alto + 10);
    for (let j = 0; j < alto; j += 6) for (let i = -((j / 6) % 2) * 4; i < 14; i += 8) {
      for (let b = 0; b < 6 && j + b < alto; b++) for (let a = 0; a < 8; a++) if (i + a >= 0 && i + a < 14) v.px(3 + i + a, 8 + j + b, a === 7 || b === 5 ? M.piedra[0] : tono(M.piedra, 0.72 - 0.035 * (i + a) + (a === 0 || b === 0 ? 0.22 : 0), a, b, 0.2));
    }
    v.rect(2, 8, 16, 2, M.piedra[4]).rect(2, 10, 16, 1, M.piedra[0]);
    cojin(v, 1, 1, 18, 8, 4, M.nieve, 4, 0.15);
    v.outline('#2c1624');
    pegar(c, v, x - 10, y - alto - 10);
  };
  for (const [a, b, w, h] of mapa.fences.filter(([, , w, h]) => h > w)) {
    for (let y = b; y < b + h; y++) if (a + 9 < W) { c.px(a + 3, y, M.hierro[0]).px(a + 4, y, M.hierro[5]).px(a + 5, y, M.hierro[3]).px(a + 6, y, M.hierro[1]); oscurecer(c, a + 7, y, 0.75); oscurecer(c, a + 8, y, 0.8); }
    for (let y = b + 70; y < b + h - 40; y += 62) pilar(a + 5, y, 24);
  }
  for (const [a, b, w, h] of mapa.fences.filter(([, , w, h]) => w >= h)) {
    const base = b + h;
    for (let x = a; x < a + w; x++) for (let j = 0; j < 5; j++) if (base + j < H) oscurecer(c, x, base + j, 0.78);
    for (let y = base - 30; y < base - 7; y++) for (let x = a + 1; x < a + w; x += 6) c.px(x, y, M.hierro[5]).px(x + 1, y, M.hierro[3]).px(x + 2, y, M.hierro[0]);
    for (const y of [base - 26, base - 12]) c.rect(a, y, w, 1, M.hierro[5]).rect(a, y + 1, w, 1, M.hierro[2]).rect(a, y + 2, w, 1, M.hierro[0]);
    for (let x = a; x < a + w; x++) for (let j = 0; j < 8; j++) c.px(x, base - 8 + j, j < 3 ? tono(M.nieve, 0.95 - j * 0.12, x, j) : M.piedra[x % 12 === 0 || j === 7 ? 0 : j === 3 ? 1 : x % 12 === 1 ? 4 : 3]);
    if (w > 100) { const n = 7; for (let i = 0; i <= n; i++) pilar(Math.round(a + 5 + (i * (w - 10)) / n), base, h - 2); }
    else pilar(a < W / 2 ? a + 13 : a + w - 13, base, h);
  }
}
