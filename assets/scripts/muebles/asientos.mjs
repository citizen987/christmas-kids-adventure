/** Asientos: sofá, sillones, sillas, banqueta y banco del jardín. Todos miran a la cámara; se giran al pintarlos. */
import { barra, bloque, girar, mullido, reclinar, retrato } from '../modelo.mjs';
import { M } from '../volumen.mjs';

/** Costura hundida en `x`, de medio píxel a cada lado. */
const costuras = (...xs) => (x) => (xs.some((k) => Math.abs(x - k) < 0.55) ? -0.2 : 0);

/** Sofá de tres plazas, con manta sobre el respaldo. */
export const sofa = (m) => [
  bloque(m, [0, 0, 3], [66, 28, 9], 2),
  ...[-18, 0, 18].flatMap((x) => [
    bloque(m, [x, 3, 10], [17.6, 21, 6], 2.6),
    ...reclinar([bloque(m, [x, -7, 14], [17.6, 6, 13], 2.8)], 10, -7, 14),
  ]),
  bloque(m, [0, -12.5, 3], [64, 6, 24], 2.8, { tono: costuras(-10.5, 10.5) }),
  ...[-31, 31].flatMap((x) => [bloque(m, [x, 0, 3], [7, 28, 13], 2), barra(m, [x, -12, 17], [x, 12, 17], 4.2)]),
  ...[-28, 28].flatMap((x) => [-11, 11].map((y) => barra(M.oscura, [x, y, 0], [x, y, 4], 1.7))),
  mullido(M.mostaza, [-20, 0, 21], [6.5, 3.2, 5.6]),
  mullido(M.verde, [20, 0, 21], [6.5, 3.2, 5.6]),
];

/** Manta navideña doblada sobre el respaldo, con franjas y flecos. */
const manta = (x) => {
  const franjas = (_, y, z) => (z > 25.2 ? null : [M.rojo, null, M.hoja, null][Math.floor(z / 2.2) % 4]);
  return [bloque(M.crema, [x, -12.5, 13], [17, 7.6, 15], 3, { color: franjas }), ...[-7, -4.2, -1.4, 1.4, 4.2, 7].map((k) => barra(M.crema, [x + k, -16, 14.5], [x + k, -16, 11], 0.8))];
};

/** Sillón de orejas. */
export const sillon = (m) => [
  bloque(m, [0, 0, 3], [24, 22, 8], 2),
  bloque(m, [0, 2.5, 10], [15.5, 18, 5.5], 2.4),
  ...reclinar([
    bloque(m, [0, -8.5, 6], [22, 5.5, 25], 2.7, { tono: costuras(-3.6, 3.6) }),
    ...[-10.5, 10.5].map((x) => bloque(m, [x, -5.5, 15], [4, 8, 14], 1.9)),
  ], 5, -8, 8),
  ...[-11.5, 11.5].flatMap((x) => [bloque(m, [x, 0.5, 3], [5.4, 21, 11], 1.8), barra(m, [x, -8, 14.5], [x, 9, 14.5], 3.2)]),
  ...[-9.5, 9.5].flatMap((x) => [-8, 8].map((y) => barra(M.oscura, [x, y, 0], [x, y, 4], 1.5))),
];

/** Silla de comedor: respaldo de barrotes, asiento tapizado y patas con travesaños. */
export const silla = () => [
  ...[-5.2, 5.2].flatMap((x) => [barra(M.madera, [x, 5, 0], [x, 5, 11], 1.15), barra(M.madera, [x, -5.6, 0], [x, -5, 11], 1.15), barra(M.madera, [x, 5, 4.5], [x, -5, 4.5], 0.7)]),
  bloque(M.madera, [0, 0, 10], [13.4, 13, 2.6], 1),
  bloque(M.rojo, [0, 0.6, 12], [11.4, 10.6, 2.6], 1.2),
  ...reclinar([
    ...[-5.2, 5.2].map((x) => barra(M.madera, [x, -5.4, 11], [x, -5.4, 29], 1.25)),
    ...[-2, 2].map((x) => barra(M.madera, [x, -5.4, 13], [x, -5.4, 26], 0.8)),
    bloque(M.madera, [0, -5.4, 25.5], [13, 2.4, 5], 1.1),
    bloque(M.madera, [0, -5.4, 14], [11, 1.8, 2], 0.8),
  ], 8, -5.4, 11),
];

export const banqueta = [
  ...[45, 135, 225, 315].map((g) => { const [x, y] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)]; return barra(M.oscura, [x * 6, y * 6, 0], [x * 4, y * 4, 11], 1.1); }),
  mullido(M.hoja, [0, 0, 12.5], [7.8, 7.8, 3.2], 2.2),
];

/** Banco del jardín, de listones y hierro, con nieve. */
const banco = [
  ...[-16, 16].flatMap((x) => [barra(M.hierro, [x, 5.5, 0], [x, 5.5, 11], 1.4), barra(M.hierro, [x, -5, 0], [x, -7.5, 25], 1.4), barra(M.hierro, [x, 5.5, 10], [x, -5, 10], 1.2)]),
  ...[-3.6, 0.6, 4.8].map((y) => bloque(M.clara, [0, y, 11], [41, 3.6, 2.2], 0.9)),
  ...[15.5, 21].map((z) => bloque(M.madera, [0, -6.6, z], [41, 2.2, 4.4], 0.9)),
  mullido(M.nieve, [0, -6.6, 26], [20.5, 2.6, 2.2], 3),
  mullido(M.nieve, [-9, 0, 13.6], [9, 5, 1.8], 2.2),
];

export const asientos = () => ({
  sofa_espalda: retrato(76, 46, girar([...sofa(M.cuero), ...manta(12)], 180), 12),
  sillon: retrato(42, 46, girar(sillon(M.mostaza), 38), 12),
  sillon_izquierda: retrato(42, 46, girar(sillon(M.mostaza), -38), 12),
  sillon_rojo: retrato(42, 46, girar(sillon(M.cuero), 38), 12),
  banco: retrato(46, 36, banco, 6),
});
