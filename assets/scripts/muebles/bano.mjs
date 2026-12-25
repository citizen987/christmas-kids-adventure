/** Muebles: baño. */
import { barra, bloque, bola, retrato, torno, vaciar } from '../modelo.mjs';
import { M } from '../volumen.mjs';

const loza = { tono: (x, y) => (y > 3 ? 0.1 : 0) };

const banera = () => [
  vaciar(bloque(M.blanco, [0, 0, 4], [49, 27, 18], 7.5, loza), bloque(M.agua, [0, 0, 9], [42, 20, 30], 7), M.blanco),
  bloque(M.agua, [0, 0, 9], [43, 21, 9], 7),
  ...[[-15, 2, 4.4], [-9, -4, 4], [-6, 3, 4.6], [1, -3, 3.6], [15, 4, 4.4], [17, -3, 3.8], [-17, -4, 3.6], [8, 5, 3.2]].map(([x, y, r]) => bola(M.blanco, [x, y, 18.6], [r, r, r * 0.7], { tono: () => 0.12 })),
  ...[-19, 19].flatMap((x) => [-8, 8].map((y) => bola(M.oro, [x, y, 2.4], [2.4, 2.4, 3]))),
  // El patito
  bola(M.oro, [8, -1, 21], [4, 3, 2.7]), bola(M.oro, [10.6, -0.6, 25], 2.5), bola(M.naranja, [13.4, 0, 24.6], [1.6, 1.1, 0.7]), bola(M.carbon, [11.8, 1.6, 25.8], 0.6),
  barra(M.metal, [-19, -11, 20], [-19, -11, 31], 1.1), barra(M.metal, [-19, -11, 31], [-13, -8, 31], 1.1), barra(M.metal, [-13, -8, 31], [-13, -8, 29], 1.1), ...[-22, -16].map((x) => bola(M.rojo, [x, -11, 24.5], 1.4)),
];

const lavabo = () => [
  torno(M.blanco, [0, -1, 0], 21, (t) => 4.4 - 2.4 * Math.sin(t * Math.PI) ** 0.7 + t, loza),
  vaciar(bloque(M.blanco, [0, 0, 19], [20, 15, 8], 3.4, loza), torno(M.agua, [0, 1, 22], 12, (t) => 3 + 5 * t, {}, 0.66), M.blanco), torno(M.agua, [0, 1, 20], 4, 5, {}, 0.6),
  barra(M.metal, [0, -5.6, 26], [0, -5.6, 32], 1), barra(M.metal, [0, -5.6, 32], [0, -1, 31], 1), ...[-4.4, 4.4].map((x) => bola(M.metal, [x, -5.6, 28], 1.4)),
];

const vater = () => [
  bloque(M.blanco, [0, -8, 14], [17, 6.4, 16], 1.8, loza), bloque(M.blanco, [0, -8, 29], [18.4, 7.6, 2.6], 1), bola(M.oro, [4.6, -7.4, 32], [1.6, 1.6, 0.9]),
  torno(M.blanco, [0, 0.5, 0], 13, (t) => 5.4 - 1.6 * Math.sin(t * Math.PI) + 1.6 * t, loza),
  vaciar(torno(M.blanco, [0, 2, 10], 6, (t) => 6 + 2.6 * Math.sqrt(t), loza, 1.05), torno(M.agua, [0, 2.4, 13], 9, 5.4, {}, 1.05), M.blanco), torno(M.agua, [0, 2.4, 11], 2.6, 5.4),
  // Tapa levantada
  { m: M.blanco, d: (x, y, z) => Math.max(Math.hypot(x / 8, (z - 22) / 8.6) * 8 - 8, Math.abs(y + 3.6 + (z - 16) * 0.1) - 0.9) * 0.7, tono: () => 0.08 },
];

export const bano = () => ({
  banera: retrato(54, 42, banera(), 12),
  lavabo: retrato(24, 34, lavabo(), 7),
  vater: retrato(24, 44, vater(), 10),
});
