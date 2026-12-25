/** Nieve, camino, losas y hielo. */
import { ruido, manchas } from '../lienzo.mjs';
import { M, mezcla, tono } from '../volumen.mjs';
import { mapa, W, H } from './plano.mjs';

/** Nieve con ondulaciones: cada pendiente se aclara u oscurece según mire a la luz. */
const monte = (x, y) => manchas(x, y * 1.5, 30, 9) + manchas(x, y * 1.5, 13, 10) * 0.3;
export const nieve = (x, y) => {
  if (ruido(x, y, 8) > 0.997) return '#ffffff';
  return tono(M.nieve, 0.72 + (monte(x + 2, y + 2) - monte(x - 2, y - 2)) * 1.15, x, y, 0.7);
};

/** Distancia de un punto al camino, con el trazado suavizado. */
const puntosCamino = mapa.path.lines.flatMap((linea) => {
  const p = [linea[0], ...linea, linea.at(-1)];
  const out = [];
  for (let i = 1; i < p.length - 2; i++) {
    for (let t = 0; t < 1; t += 0.02) {
      out.push([0, 1].map((k) => 0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t
        + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t
        + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3)));
    }
  }
  return out;
});
const lejos = 99;
export const distanciaCamino = new Float32Array(W * H).fill(lejos);
for (const [a, b] of puntosCamino) {
  const r = mapa.path.width / 2 + 6;
  for (let y = Math.max(0, Math.floor(b - r)); y < Math.min(H, b + r); y++) {
    for (let x = Math.max(0, Math.floor(a - r)); x < Math.min(W, a + r); x++) {
      const d = Math.hypot(a - x, b - y);
      if (d < distanciaCamino[y * W + x]) distanciaCamino[y * W + x] = d;
    }
  }
}

/** Losas irregulares: cada píxel pertenece a la piedra más cercana. */
const losa = (x, y, t, semilla) => {
  let d1 = 1e9;
  let d2 = 1e9;
  let tono = 0;
  const cx = Math.floor(x / t);
  const cy = Math.floor(y / t);
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    const d = Math.hypot(x - (i + 0.15 + ruido(i, j, semilla) * 0.7) * t, y - (j + 0.15 + ruido(i, j, semilla + 1) * 0.7) * t);
    if (d < d1) { d2 = d1; d1 = d; tono = ruido(i, j, semilla + 2); } else if (d < d2) d2 = d;
  }
  return { hueco: d2 - d1, tono };
};

/** Hielo: placas grandes de tonos distintos con grietas talladas. */
export const hielo = (x, y) => {
  const l = losa(x + manchas(x, y, 14, 25) * 12, y + manchas(x, y, 14, 26) * 12, 50, 27);
  if (l.hueco < 1.3) return '#ffffff';
  if (l.hueco < 3) return M.agua[5];
  if (l.hueco < 4.4) return M.agua[2];
  const m = manchas(x + y * 0.8, y - x * 0.4, 22, 19);
  return m > 0.76 ? M.agua[5] : tono(M.agua, 0.42 + l.tono * 0.34, x, y, 0.3);
};

/** Luz de cada piedra: canto claro donde el hueco queda arriba a la izquierda y oscuro al otro lado. */
export const piedra = (x, y, t, semilla, junta) => {
  const l = losa(x, y, t, semilla);
  if (l.hueco < junta) return null;
  const luz = losa(x - 1.6, y - 1.6, t, semilla).hueco < junta ? 0.3 : losa(x + 1.6, y + 1.6, t, semilla).hueco < junta ? -0.3 : 0;
  return tono(l.tono > 0.72 ? M.pino.map((k, i) => mezcla(k, M.piedra[i], 0.72)) : M.piedra, 0.5 + luz + (l.tono - 0.5) * 0.3, x, y, 0.3);
};
