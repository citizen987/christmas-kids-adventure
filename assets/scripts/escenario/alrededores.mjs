/** Lo que rodea el escenario: bosque nevado por los cuatro lados y, tras el portón, una calle. Se ve de lejos y al bajar la cámara. */
import { Lienzo, manchas, ruido } from '../lienzo.mjs';
import { abeto, jardin } from '../jardin.mjs';
import { SALIDA, bordeCalle, buzon, sueloDeFuera } from './calle.mjs';
import { oscurecer } from './luces.mjs';
import { W, H } from './plano.mjs';

const [MX, MY] = [400, 300];
/** Cuadrícula de la que sale cada árbol, muy movido de su sitio. */
const [PASO_X, PASO_Y] = [36, 26];
const BRUMA = [141, 156, 196];

/** De grande a pequeño. Varios de cada, para que no se repitan a la vista. */
const abetos = () => [abeto(66, 100, 5, 3, 0.18), abeto(58, 92, 5, 41, 0.28), abeto(50, 78, 4, 9, 0.12), abeto(46, 70, 4, 23, 0.3), abeto(36, 54, 3, 17, 0.2), abeto(28, 42, 3, 29, 0.3)];

/** Cuánto se aleja un punto del escenario. */
const lejania = (x, y) => Math.hypot(Math.max(-x, x - W, 0), Math.max(-y, y - H, 0));

/** Dónde va cada planta, de atrás adelante. Ninguna pisa el escenario, porque saldría cortada, ni la calle. */
function plantas() {
  const { arbusto, arbol_pelado: pelado, ramas } = jardin();
  const arboles = abetos();
  const cabe = (d, x, y) => {
    if (x + d.w / 2 > -2 && x - d.w / 2 < W + 2 && y > -2 && y - d.h < H + 1) return false;
    if (y < H) return true;
    const [arriba, abajo] = bordeCalle(x);
    if (y < arriba) return true;
    // Frente al portón queda despejado; hacia los lados el bosque se va comiendo la calle
    return y > abajo && y - d.h > abajo - 4 - Math.max(0, Math.abs(x - SALIDA) - 170) * 0.55;
  };
  const puestas = [];
  for (let j = Math.floor(-MY / PASO_Y); j * PASO_Y < H + MY + 100; j++) for (let i = Math.floor(-MX / PASO_X) - 1; i * PASO_X < W + MX + 40; i++) {
    const azar = (n) => ruido(i, j, 70 + n);
    const x = Math.round((i + (j % 2 ? 0.5 : 0) + (azar(0) - 0.5) * 0.9) * PASO_X);
    const y = Math.round((j + (azar(1) - 0.5) * 0.9) * PASO_Y);
    // A corros, con claros de nieve entre ellos; más espeso cuanto más lejos
    if (azar(2) > 0.25 + lejania(x, y) / 500 + (manchas(x, y, 80, 76) - 0.45) * 1.9) continue;
    const suelto = azar(3);
    const primero = suelto < 0.07 ? [pelado] : suelto < 0.18 ? [arbusto] : [];
    const d = [...primero, ...arboles.slice(Math.floor(azar(4) * arboles.length)), arbusto].find((k) => cabe(k, x, y));
    if (d) puestas.push({ d, x, y });
  }
  for (const [dx, dy] of [[-96, 26], [78, 22], [148, 27]]) puestas.push({ d: ramas, x: SALIDA + dx, y: H + dy });
  puestas.push({ d: buzon(), x: SALIDA - 32, y: H + 33 });
  return puestas.sort((a, b) => a.y - b.y);
}

/** El hueco del centro es el escenario y queda transparente. */
export function alrededores() {
  const c = new Lienzo(W + MX * 2, H + MY * 2);
  const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const enLienzo = (x, y) => x >= -MX && y >= -MY && x < W + MX && y < H + MY && !dentro(x, y);
  for (let y = -MY; y < H + MY; y++) for (let x = -MX; x < W + MX; x++) if (!dentro(x, y)) c.px(x + MX, y + MY, sueloDeFuera(x, y));
  const todas = plantas();
  for (const { d, x, y } of todas) {
    const r = d.w * 0.42;
    for (let j = -5; j <= 4; j++) for (let i = Math.floor(-r); i <= r + 8; i++) if (((i - 4) / (r + 2)) ** 2 + (j / 5) ** 2 < 1 && enLienzo(x + i, y + j)) oscurecer(c, x + i + MX, y + j + MY, 0.72);
  }
  for (const { d, x, y } of todas) {
    // Bruma: cuanto más lejos, más apagado. A saltos, que es como se pinta en pixel art
    const bruma = Math.min(3, Math.floor(lejania(x, y) / 60)) * 0.11;
    const [x0, y0] = [Math.round(x - d.w / 2), y - d.h];
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) {
      if (!d.alpha(i, j) || !enLienzo(x0 + i, y0 + j)) continue;
      const [de, a] = [(j * d.w + i) * 4, ((y0 + j + MY) * c.w + x0 + i + MX) * 4];
      for (let k = 0; k < 3; k++) c.data[a + k] = Math.round(d.data[de + k] * (1 - bruma) + BRUMA[k] * bruma);
    }
  }
  return c;
}
