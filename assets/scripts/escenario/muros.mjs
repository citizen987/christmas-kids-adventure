/** Paredes: cada una da el color de un píxel de la cara del muro. Se eligen por su nombre en `muros:`. */
import { ruido, manchas } from '../lienzo.mjs';
import { M, mezcla, rampa, tono } from '../volumen.mjs';
import { CARA } from './plano.mjs';

/** Pared: cornisa, papel con la luz cayendo desde arriba a la izquierda, friso en relieve y rodapié. */
const FRISO = 13;
const interior = (papel, raya) => (x, y) => {
  if (y < 4) return M.oscura[[0, 4, 3, 1][y]];
  if (y < 7) return papel[2];
  if (y < CARA - FRISO) return raya(x, y) ?? (y < 9 ? mezcla(papel[2], papel[3], 0.6) : papel[3]);
  const j = y - (CARA - FRISO);
  if (j < 2) return M.madera[j ? 1 : 5];
  if (j >= FRISO - 3) return M.oscura[[4, 2, 0][j - FRISO + 3]];
  const i = x % 12;
  if (i === 0) return M.madera[0];
  if (i === 1) return M.madera[4];
  return j === 3 && i > 2 && i < 11 ? M.madera[1] : j === FRISO - 5 && i > 2 && i < 11 ? M.madera[4] : i === 3 && j > 3 ? M.madera[1] : i === 10 && j > 3 ? M.madera[4] : M.madera[j === 2 ? 2 : 3];
};
const alicatado = (m, cenefa) => (x, y) => {
  if (y < 4) return M.oscura[[0, 4, 3, 1][y]];
  if (y >= CARA - 2) return m[y === CARA - 1 ? 0 : 4];
  if (y > 13 && y < 17) return cenefa[y === 14 ? 5 : y === 16 ? 1 : 3];
  const [i, j] = [(x + (Math.floor(y / 6) % 2) * 5) % 10, y % 6];
  return i === 0 || j === 0 ? m[2] : i === 1 || j === 1 ? m[5] : y < 8 ? m[3] : m[4];
};
/** Fachada: troncos redondos bajo un alero nevado con carámbanos. */
const fachada = (x, y) => {
  const alero = 7 + 2.5 * manchas(x, 0, 7, 13);
  if (y < alero) return tono(M.nieve, 0.95 - y * 0.06, x, y);
  if (ruido(Math.floor(x / 2), 3, 14) > 0.86 && y < alero + 2 + ruido(Math.floor(x / 2), 4, 14) * 6) return M.agua[x % 2 ? 4 : 5];
  if (y < alero + 3) return M.oscura[0];
  const j = (y + 1) % 8;
  const veta = ruido(Math.floor(x / 9), y, 23) > 0.84;
  return M.oscura[[4, 5, 4, 3, 3, 2, 1, 0][j] - (veta && j > 0 && j < 6 ? 1 : 0)];
};
const crema = rampa('#ecd6a6', '#6e3f36', '#ffffff');
const verdes = rampa('#4f7d5c');
const cielo = rampa('#bfdce8', '#4a5f94', '#ffffff');
export const muros = {
  casa: interior(crema, (x, y) => (x % 14 < 2 ? crema[4] : x % 14 === 8 && y % 7 === 3 ? crema[2] : null)),
  infantil: interior(cielo, (x, y) => ((x % 16 === 4 && y % 8 === 5) || (x % 16 === 12 && y % 8 === 1) ? M.oro[4] : null)),
  rosa: interior(rampa('#eec4b4', '#6e3f56', '#ffffff'), (x) => (x % 12 < 3 ? '#f6d8cc' : null)),
  lila: interior(rampa('#cdb6d6', '#4a3266', '#ffffff'), (x, y) => ((x % 12 === 3 && y % 8 === 4) || (x % 12 === 9 && y % 8 === 0) ? '#f0e4f6' : null)),
  salvia: interior(rampa('#c3d3ac', '#3f5a50', '#ffffff'), (x) => (x % 10 === 0 ? '#a5ba8d' : null)),
  verde: interior(verdes, (x) => (x % 10 < 2 ? verdes[4] : null)),
  azulejo: alicatado(rampa('#cfe8f1', '#3f5f94', '#ffffff'), M.azul),
  azulejo_crema: alicatado(rampa('#f0e2c2', '#6b4a5a', '#ffffff'), M.rojo),
  tronco: fachada,
};
