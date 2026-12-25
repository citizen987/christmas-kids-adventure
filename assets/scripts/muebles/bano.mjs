/** Muebles: baño. */
import { barra, bloque, bola, retrato, torno, vaciar } from '../modelo.mjs';
import { M } from '../volumen.mjs';

const loza = { tono: (x, y) => (y > 3 ? 0.1 : 0) };

/** El patito, con el centro de su cuerpo en `x, y, z`. */
const patito = (x, y, z) => [
  bola(M.oro, [x, y, z], [4, 3, 2.7]), bola(M.oro, [x + 2.6, y + 0.4, z + 4], 2.5), bola(M.naranja, [x + 5.4, y + 1, z + 3.6], [1.6, 1.1, 0.7]), bola(M.carbon, [x + 3.8, y + 2.6, z + 4.8], 0.6),
];

/** Cuba vacía, con patas y grifo. */
const cuba = () => [
  vaciar(bloque(M.blanco, [0, 0, 4], [49, 27, 18], 7.5, loza), bloque(M.agua, [0, 0, 9], [42, 20, 30], 7), M.blanco),
  ...[-19, 19].flatMap((x) => [-8, 8].map((y) => bola(M.oro, [x, y, 2.4], [2.4, 2.4, 3]))),
  barra(M.metal, [-19, -11, 20], [-19, -11, 31], 1.1), barra(M.metal, [-19, -11, 31], [-13, -8, 31], 1.1), barra(M.metal, [-13, -8, 31], [-13, -8, 29], 1.1), ...[-22, -16].map((x) => bola(M.rojo, [x, -11, 24.5], 1.4)),
];

/** Llena de espuma, con el regalo morado medio hundido. */
const banera = () => [
  ...cuba(),
  bloque(M.agua, [0, 0, 9], [43, 21, 9], 7),
  bloque(M.morado, [-6, -1, 12], [12, 9, 12], 0.8), bloque(M.oro, [-6, -1, 12], [2.6, 9.6, 12.5], 0.5), bola(M.oro, [-8.6, -1, 25.6], [2.8, 1.6, 1.9]), bola(M.oro, [-3.4, -1, 25.6], [2.8, 1.6, 1.9]),
  ...[[-17, 2, 4.4], [-13, 5.6, 3.6], [-6, 6, 3.8], [1.6, 5, 3.6], [2, -3, 3.6], [15, 4, 4.4], [17, -3, 3.8], [-17, -4, 3.6], [8, 5, 3.2]].map(([x, y, r]) => bola(M.blanco, [x, y, 18.6], [r, r, r * 0.7], { tono: () => 0.12 })),
  ...patito(8, -1, 21),
];

/** Sin agua: el patito, varado en el fondo, y unas pompas. */
const vacia = () => [
  ...cuba(), ...patito(9, 0, 12),
  ...[[-17, -3, 2.4], [16, 5, 2.2], [3, 5, 1.8]].map(([x, y, r]) => bola(M.blanco, [x, y, 9.5], r, { tono: () => 0.12 })),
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
  banera_vacia: retrato(54, 42, vacia(), 12),
  lavabo: retrato(24, 34, lavabo(), 7),
  vater: retrato(24, 44, vater(), 10),
});
