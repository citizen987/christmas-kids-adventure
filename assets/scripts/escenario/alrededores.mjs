/** Nieve de fuera del escenario: se ve de lejos, cuando la pantalla es más ancha o más alta que él. */
import { Lienzo } from '../lienzo.mjs';
import { nieve } from './exterior.mjs';
import { W, H } from './plano.mjs';

const MARGEN = [240, 200];

/** El hueco del centro es el escenario y queda transparente. */
export function alrededores() {
  const [mx, my] = MARGEN;
  const c = new Lienzo(W + mx * 2, H + my * 2);
  for (let y = -my; y < H + my; y++) for (let x = -mx; x < W + mx; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) c.px(x + mx, y + my, nieve(x, y));
  }
  return c;
}
