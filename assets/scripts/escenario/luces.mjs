/** Sombras y resplandores sobre lo ya pintado. */
import { W, H } from './plano.mjs';

const VIOLETA = [0.92, 0.94, 1.08];
export function oscurecer(c, x, y, k) {
  const i = (y * c.w + x) * 4;
  for (let j = 0; j < 3; j++) c.data[i + j] = Math.min(255, Math.round(c.data[i + j] * (k + (1 - k) * (VIOLETA[j] - 0.92) * 1.4)));
}

/** Luz cálida en tres anillos, como en pixel art: sin degradado continuo. */
export function resplandor(c, cx, cy, radio, fuerza) {
  for (let y = Math.max(0, cy - radio); y < Math.min(H, cy + radio); y++) for (let x = Math.max(0, cx - radio); x < Math.min(W, cx + radio); x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.25) / radio + ((x + y) % 2) * 0.03;
    if (d >= 1) continue;
    const k = fuerza * (d < 0.35 ? 1 : d < 0.68 ? 0.6 : 0.28);
    const i = (y * c.w + x) * 4;
    [1, 0.72, 0.2].forEach((v, j) => { c.data[i + j] = Math.min(255, Math.round(c.data[i + j] * (1 + k * v * 0.75))); });
  }
}

/** Luz de una ventana sobre el suelo, inclinada hacia la derecha. */
export function haz(c, x0, y0, cara) {
  for (let j = 0; j < 44; j++) for (let i = -12; i < 12; i++) {
    if (Math.abs(i) < 1 || j === 20 || j === 21) continue;
    const [x, y] = [x0 + i + Math.floor(j * 0.45), y0 + j];
    if (y >= H || x >= W || cara[y * W + x]) continue;
    const o = (y * W + x) * 4;
    [1.2, 1.2, 1.24].forEach((v, k) => { c.data[o + k] = Math.min(255, Math.round(c.data[o + k] * v)); });
  }
}

export function sombraDe(c, v, x, y) {
  for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) if (v.alpha(i, j) && x + i < W && y + j < H) oscurecer(c, x + i, y + j, 0.7);
}

export function pegar(c, v, x, y) {
  for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) {
    const X = x + i;
    const Y = y + j;
    if (v.alpha(i, j) && X >= 0 && Y >= 0 && X < W && Y < H) c.data.set(v.data.subarray((j * v.w + i) * 4, (j * v.w + i) * 4 + 4), (Y * W + X) * 4);
  }
}
