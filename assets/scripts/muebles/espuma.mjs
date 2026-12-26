/**
 * Espuma de baño que se mueve: pompas apiñadas que se mecen, crecen y estallan, y otras sueltas que suben por el aire.
 * Todo va en función de `t`, de 0 a 1: la vuelta entera del bucle. Con vueltas enteras, el final enlaza con el principio.
 */
import { azar } from '../lienzo.mjs';
import { mezcla } from '../volumen.mjs';

const VUELTA = Math.PI * 2;
const onda = (t, vueltas, fase) => Math.sin((t * vueltas + fase) * VUELTA);
const hex = (c, x, y) => {
  const o = (y * c.w + x) * 4;
  return `#${[...c.data.subarray(o, o + 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
/** Color translúcido: se mezcla con lo que haya, o queda a medias en el aire. */
const velo = (c, x, y, color, fuerza) => {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
  if (c.alpha(x, y) === 255) c.px(x, y, mezcla(hex(c, x, y), color, fuerza));
  else c.px(x, y, color, Math.max(c.alpha(x, y), Math.round(255 * fuerza)));
};

/** Más azul que la loza, para que no se confundan. */
const TONOS = ['#8fa3d6', '#aebfe8', '#cbdaf5', '#e6f0fd', '#ffffff'];
/** Irisado del jabón, en la sombra de algunas pompas. */
const IRIS = ['#e3b9e4', '#a9dcec', '#c4b8ee'];

/** Una pompa de la espuma: brillo arriba a la izquierda y borde en sombra abajo a la derecha. */
export function pompa(c, cx, cy, r, iris) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    const [i, j] = [(x - cx) / r, (y - cy) / r];
    const d = i * i + j * j;
    if (d > 1) continue;
    const luz = 0.62 - 0.36 * i - 0.44 * j - (d > 0.62 ? 0.16 : 0);
    const n = Math.max(0, Math.min(4, Math.floor(luz * 4.6)));
    c.px(x, y, n === 1 && iris ? iris : TONOS[n]);
  }
}

/** Cuatro gotitas que saltan donde ha estallado una. */
export function estallido(c, x, y, r, fuerza) {
  for (const [i, j] of [[-1, -0.7], [1, -0.8], [-0.8, 0.7], [0.9, 0.6]]) velo(c, Math.round(x + i * r), Math.round(y + j * r), '#ffffff', fuerza);
}

/**
 * Reparte pompas en `zona` (`(x, y) => ¿cabe?`), dentro de la caja `[x0, y0, x1, y1]`. Las de atrás van antes.
 * Una de cada cinco vive y estalla; las demás solo se mecen.
 */
export function espuma([x0, y0, x1, y1], zona, cuantas, semilla) {
  const r = azar(semilla);
  const pompas = [];
  for (let n = 0; pompas.length < cuantas && n < 4000; n++) {
    const [x, y, radio] = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1.9 + r() ** 1.6 * 2.5];
    if (!zona(x, y) || pompas.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) < (p.radio + radio) * 0.6)) continue;
    pompas.push({ x, y, radio, fase: r(), vive: r() < 0.22, iris: r() < 0.4 ? IRIS[Math.floor(r() * 3)] : null });
  }
  return pompas.sort((a, b) => a.y - b.y);
}

/** Pinta las pompas en el momento `t`. Una ola lenta las recorre de lado a lado. */
export function pintarEspuma(c, pompas, t) {
  for (const { x, y, radio, fase, vive, iris } of pompas) {
    const cy = y + 0.7 * onda(t, 1, -x / 44);
    const cx = x + 0.4 * onda(t, 1, fase);
    if (!vive) { pompa(c, cx, cy, radio + 0.25 * onda(t, 1, fase), iris); continue; }
    // Crece despacio, estalla y deja un hueco un momento
    const vida = (t + fase) % 1;
    if (vida < 0.84) pompa(c, cx, cy - vida * 0.8, 1 + (radio + 0.5) * Math.min(1, vida * 1.7), iris);
    else if (vida < 0.92) estallido(c, cx, cy - 1, radio + (vida - 0.84) * 14, 0.9);
  }
}

/** Pompa de jabón suelta: casi transparente, con su borde y su destello. */
export function burbuja(c, cx, cy, r, fuerza) {
  const [x0, y0] = [Math.round(cx), Math.round(cy)];
  const R = Math.ceil(r);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const d = Math.hypot(i, j);
    if (d > r + 0.3) continue;
    const borde = d > r - 0.75;
    const sombra = i + j > r * 0.4;
    velo(c, x0 + i, y0 + j, borde ? (sombra ? '#7f86c4' : i - j > r ? '#d9a6dc' : '#ffffff') : '#e2f2ff', (borde ? 0.95 : 0.3) * fuerza);
  }
  if (r >= 1.8) velo(c, x0 - 1, y0 - 1, '#ffffff', fuerza);
}

/** Las que se escapan: `[x, y, radio, sube, fase]`. Nacen en la espuma, suben meciéndose y estallan. */
export function pintarSueltas(c, sueltas, t) {
  for (const [x, y, r, sube, fase] of sueltas) {
    const vida = (t + fase) % 1;
    const alto = Math.min(vida, 0.8) / 0.8;
    const [cx, cy] = [x + Math.sin(alto * 7 + fase * 9) * 1.6 * alto, y - sube * alto];
    if (vida < 0.8) burbuja(c, cx, cy, r * Math.min(1, 0.4 + vida * 4), 1);
    else if (vida < 0.88) estallido(c, cx, cy, r + (vida - 0.8) * 16, 1);
  }
}

/** Gota que cuelga de un grifo, cae y salpica. */
export function gotear(c, x, y0, y1, t) {
  if (t < 0.5) velo(c, x, y0, '#7cc4e6', 0.4 + t);
  else if (t < 0.7) { const y = Math.round(y0 + (y1 - y0) * ((t - 0.5) / 0.2) ** 2); c.px(x, y, '#5fb2dc').px(x, y - 1, '#d6f1fb'); }
  else if (t < 0.8) estallido(c, x, y1 - 1, 1 + (t - 0.7) * 20, 0.95);
}
