/** La espuma cuando se quita el tapón: baja con el agua, gira hacia el desagüe y se va por él con unas últimas pompas. */
import { Lienzo } from '../lienzo.mjs';
import { burbuja, estallido, pompa } from './espuma.mjs';

const tramo = (t, de, a) => Math.min(1, Math.max(0, (t - de) / (a - de)));

/** Lo que gira se ve desde arriba en escorzo. */
const ESCORZO = 0.35;
/** Las últimas pompas que escupe el desagüe: [cuándo, desvío, radio, lo que sube]. */
const GLUGLU = [[0.7, -2, 1.6, 9], [0.76, 2, 2.2, 14], [0.8, 0, 1.4, 11]];

/** Pinta en `c` solo lo que cae dentro de la bañera. */
function recortar(c, hueco, pinta) {
  const capa = new Lienzo(c.w, c.h);
  pinta(capa);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const o = (y * c.w + x) * 4;
    if (capa.data[o + 3] && hueco(x, y)) c.data.set(capa.data.subarray(o, o + 4), o);
  }
}

/**
 * `t` va de 0 a 1 en todo el vaciado y `baja`, lo mismo para el agua. `flota` pinta lo que va entre la espuma de detrás y la de delante.
 * `cae`: píxeles que ha bajado el agua. `borde`: desde qué altura la espuma está fuera, sobre la loza. `centro`: el desagüe, con la bañera llena.
 */
export function desague(c, { t, baja, hueco, detras, delante, borde, cae, centro: [x0, y0], flota }) {
  const dentro = (x, y) => hueco(x, y) || (baja < 0.12 && y < borde + 3);
  const girar = (capa, { x, y, radio, iris }) => {
    const [i, j] = [x - x0, (y - y0) / ESCORZO];
    const lejos = Math.hypot(i, j);
    // Lo que está cerca del desagüe se va antes
    const e = tramo(t, 0.08 + lejos * 0.006, 0.5 + lejos * 0.008) ** 1.4;
    if (e >= 1) return;
    const giro = 5 * e * e;
    const [u, v] = [(i * Math.cos(giro) - j * Math.sin(giro)) * (1 - e), (i * Math.sin(giro) + j * Math.cos(giro)) * (1 - e)];
    pompa(capa, x0 + u, y0 + v * ESCORZO + cae, Math.max(1, radio * (1 - 0.55 * e)), iris);
  };
  recortar(c, dentro, (capa) => { for (const p of detras) girar(capa, p); });
  flota();
  recortar(c, dentro, (capa) => { for (const p of delante) if (p.y <= borde) girar(capa, p); });
  // La que rebosaba no se va con el agua: se deshace sobre el borde
  for (const { x, y, radio, fase, iris } of delante) {
    if (y <= borde) continue;
    const fin = 0.2 + fase * 0.45;
    if (t < fin) pompa(c, x, y + t * 2, radio * (1 - 0.5 * t / fin), iris);
    else if (t < fin + 0.07) estallido(c, x, y + 1, radio, 0.9);
  }
  for (const [cuando, dx, r, sube] of GLUGLU) {
    const v = (t - cuando) / 0.17;
    if (v < 0 || v > 1.2) continue;
    const y = y0 + cae - sube * Math.min(1, v);
    if (v < 1) burbuja(c, x0 + dx, y, r, 1);
    else estallido(c, x0 + dx, y, r + 1, 1);
  }
}
