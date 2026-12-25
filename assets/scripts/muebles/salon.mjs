/** Muebles: salón y aparadores del comedor. */
import { barra, bloque, bola, girar, llevar, puerta, retrato, torno, vaciar, veta } from '../modelo.mjs';
import { M } from '../volumen.mjs';
import { PANTALLA, cuerpo } from './dormitorios.mjs';
import { animar, conAire, hoguera, llama, vapor } from './animado.mjs';

const NEGRO = M.carbon.map(() => '#1a0f1c');
const mod = (a, n) => ((a % n) + n) % n;

/** Ladrillo a soga: hiladas con junta oscura y alguna pieza más tostada. */
const ladrillo = {
  color: (x, y, z) => { const fila = Math.floor(z / 5); return mod(Math.floor(x / 9 + (fila % 2) / 2) * 7 + fila * 5, 9) < 2 ? M.cuero : null; },
  tono: (x, y, z) => { const fila = Math.floor(z / 5); return mod(z, 5) < 0.9 || mod(x + (fila % 2) * 4.5, 9) < 0.9 ? -0.2 : 0.1; },
};

const vela = ([x, y, z], h = 9) => [torno(M.oro, [x, y, z], 1.2, 2.8), torno(M.rojo, [x, y, z + 1], h, 1.7)];

const chimenea = () => {
  const boca = { d: (x, y, z) => Math.max(Math.abs(x) - 13, Math.hypot(Math.max(0, Math.abs(x) - 3), Math.max(0, z - 19)) - 10, -z, 2 - y) };
  const dentro = vaciar(bloque(M.ladrillo, [0, 0, 0], [52, 17, 45], 0.8, ladrillo), boca, NEGRO);
  const arco = { m: M.piedra, d: (x, y, z) => Math.max(boca.d(x, 9, z) - 3, -boca.d(x, 9, z), Math.abs(y - 8.4) - 1.2) * 0.8, tono: (x, y, z) => (mod(Math.atan2(z - 19, x) * 5, 2.2) < 0.4 && z > 19 ? -0.2 : 0.14) };
  return [
    dentro, arco, bloque(M.ladrillo, [0, -4, 45], [33, 9, 38], 0.8, ladrillo), bloque(M.clara, [0, 1, 44], [58, 20, 4], 1, { tono: veta }), bloque(M.piedra, [0, 10, 0], [44, 7, 2], 0.7),
    // Guirnalda y velas en la repisa
    ...Array.from({ length: 13 }, (_, i) => bola(M.hoja, [-15 + i * 2.5, 6 + (i % 2), 49], [2.2, 2, 1.9])), ...[-9, 0, 10].map((x) => bola(M.rojo, [x, 8.4, 50], 1.3)),
    ...vela([-23, 3, 48]), ...vela([23, 3, 48]),
  ];
};

const mesita = () => [
  ...[-17, 17].flatMap((x) => [-8, 8].map((y) => torno(M.madera, [x, y, 0], 11, (t) => 1.5 + t))), bloque(M.madera, [0, 0, 9.4], [38, 20, 3], 0.6), bloque(M.madera, [0, 0, 3], [34, 16, 1.4], 0.5),
  bloque(M.clara, [0, 0, 12], [42, 24, 2.6], 1.2, { tono: veta }),
  // Libro abierto, taza humeante y un plato con una galleta
  ...llevar(girar([bloque(M.azul, [0, 0, 0], [13, 9, 0.8], 0.3), ...[-3, 3].map((x) => bloque(M.crema, [x, 0, 0.6], [5.6, 8, 1.2], 0.5, { tono: (a, b) => (mod(b, 2) < 0.8 && Math.abs(a - x) < 2 ? -0.22 : 0.05) }))], 14), [-10, 1, 14.6]),
  torno(M.blanco, [10, -1, 14.6], 1, 5), vaciar(torno(M.rojo, [10, -1, 15.4], 6, 2.9), torno(M.oscura, [10, -1, 19.6], 4, 2), M.oscura), barra(M.rojo, [13, -1, 17], [14.6, -1, 18.6], 0.7), barra(M.rojo, [14.6, -1, 18.6], [13, -1, 20], 0.7),
];

const vitrina = () => {
  const alto = [-11, 11].reduce((p, x) => vaciar(p, bloque(M.oscura, [x, 4, 34], [18.6, 11, 27], 1), M.oscura), bloque(M.madera, [0, -1, 27], [43, 11, 37], 0.8, { tono: veta }));
  const plato = (x, z) => ({ m: M.blanco, d: (a, b, c) => Math.max(Math.hypot(a - x, (c - z) * 0.8) - 4.1, Math.abs(b - 0.6 + (c - z) * 0.12) - 0.7) * 0.8, color: (a, b, c) => { const k = Math.hypot(a - x, (c - z) * 0.8); return k < 1.5 ? M.azul : null; }, tono: () => 0.2 });
  return [
    alto, { m: M.madera, d: (x, y, z) => Math.max(Math.hypot(x / 2.6, z - 60) - 9, Math.abs(y + 1) - 6.4, 62 - z) * 0.6, tono: veta }, bola(M.oro, [0, 5.6, 66], 1.3),
    bloque(M.madera, [0, 0, 0], [44, 15, 25], 0.8, { tono: veta }), bloque(M.madera, [0, 0.6, 24], [46, 17, 3], 1, { tono: veta }),
    ...[-10.4, 10.4].flatMap((x) => [...puerta(M.madera, [x, 7.4, 3], [19, 19], [x < 0 ? 7 : -7, 11]), bloque(M.madera, [x * 1.05, 1, 46.6], [18.4, 7, 1.6], 0.4)]),
    ...[-15.6, -6.6, 6.6, 15.6].flatMap((x) => [plato(x, 40), plato(x, 54)]), ...[-20, 0, 20].map((x) => barra(M.clara, [x, 4.6, 30], [x, 4.6, 62], 0.8)),
  ];
};

const aparador = () => [
  ...cuerpo(M.madera, [33, 15, 25]), ...[-10.4, 0, 10.4].flatMap((x) => [...puerta(M.madera, [x, 6.8, 14], [9.8, 7]), ...puerta(M.madera, [x, 6.8, 4], [9.8, 9])]),
  torno(M.azul, [-9, 0, 25], 10, (t) => 2.4 + 2.6 * Math.sin(Math.min(1, t * 1.25) * Math.PI) ** 0.7), ...[[-11.6, 0, 37], [-6.4, 1, 37], [-9, 0, 40], [-9, 2, 36.6]].map((s) => bola(M.hoja, s, 2.8)), ...[[-10, 2.6, 39], [-7, 3, 37]].map((s) => bola(M.rojo, s, 1.1)),
  bloque(M.oro, [8, -1, 25], [12, 2, 13], 0.6, { color: (x, y, z) => (y > -0.6 && Math.abs(x - 8) < 4 && Math.abs(z - 31.5) < 4.4 ? (z < 30 ? M.nieve : Math.hypot(x - 8, z - 31) < 1.8 ? M.hoja : M.agua) : null), tono: () => 0.12 }),
];

const reloj = () => [
  bloque(M.madera, [0, 0, 0], [18, 12, 9], 0.9, { tono: veta }), vaciar(bloque(M.madera, [0, 0, 8], [13, 9, 34], 0.8, { tono: veta }), bloque(M.oscura, [0, 4, 13], [8, 6, 25], 0.6), M.oscura),
  bloque(M.madera, [0, 0, 41], [17.4, 11.6, 18], 0.9, { tono: veta }),
  { m: M.madera, d: (x, y, z) => Math.max(Math.hypot(x, (z - 57) * 1.2) - 8.7, Math.abs(y) - 5.8, 57 - z) * 0.7 }, bola(M.oro, [0, 0, 66], 1.6),
  { m: M.oro, d: (x, y, z) => Math.max(Math.hypot(x, z - 50) - 6.8, Math.abs(y - 6) - 0.8) * 0.8, color: (x, y, z) => { const [i, j] = [x, z - 50]; if (Math.hypot(i, j) > 5.6) return null; return (Math.abs(i) < 0.6 && j > -0.6 && j < 4.4) || (Math.abs(j) < 0.6 && i > -0.6 && i < 3.2) ? NEGRO : M.crema; }, tono: () => 0.2 },
];

export const planta = () => [
  vaciar(torno(M.naranja, [0, 0, 0], 13, (t) => 5 + 2.4 * t), torno(M.oscura, [0, 0, 11], 6, 6), M.oscura), torno(M.naranja, [0, 0, 11], 2.6, 8.2), torno(M.oscura, [0, 0, 10], 3, 6), barra(M.oscura, [0, 0, 10], [0, 0, 26], 1.2),
  ...[[-5, 2, 23, 5], [5, 2, 23, 5], [0, 5, 22, 4.6], [0, -4, 24, 5.4], [-4.4, 0, 31, 4.8], [4.4, 0, 31, 4.8], [0, 3, 31, 5], [0, 0, 38, 5]].map(([x, y, z, k]) => {
    const b = bola(M.hoja, [x, y, z], k);
    return { ...b, d: (i, j, l) => b.d(i, j, l) + 0.5 * Math.sin(i * 1.7) * Math.sin(j * 1.9 + l * 1.3) };
  }),
  ...[[-4, 6, 26], [4, 6.6, 24], [0, 7.6, 32], [-6, 4, 33], [5, 4, 35], [0, 4.6, 40]].map((s) => bola(M.rojo, s, 1.3)),
];

const camaPerro = () => {
  const aro = (x, y, z) => { const k = Math.hypot(x, y * 1.45); return Math.hypot(k - 15.4, (z - 4.4) * 1.1) - 4.4; };
  const hueso = (x, y) => (Math.abs(x) < 3.4 && Math.abs(y - 1) < 1) || [-3.6, 3.6].some((i) => [-0.4, 2.4].some((j) => Math.hypot(x - i, y - j) < 1.5));
  return [{ m: M.cuero, d: (x, y, z) => Math.max(aro(x, y, z), y > 6 && Math.abs(x) < 7 ? (z - 5.6) * 0.8 : -9) * 0.66, tono: (x, y) => (Math.abs(mod((Math.atan2(y, x) / Math.PI) * 6, 1) - 0.5) < 0.05 ? -0.2 : 0) }, torno(M.crema, [0, 0, 0], 4.6, 15, { color: (x, y) => (hueso(x, y) ? M.pino : null) }, 0.68)];
};

/** El péndulo, dentro de la caja del reloj. */
const pendulo = (c, a) => {
  const x = 10.5 + 1.6 * Math.sin(a);
  for (let y = 29; y < 41; y++) c.px(10.5 + ((x - 10.5) * (y - 29)) / 12, y, M.oro[3]);
  c.ellipse(x, 42, 2.1, 2.1, M.oro[2]).ellipse(x - 0.3, 41.6, 1.2, 1.2, M.oro[4]);
};

export const salon = () => ({
  chimenea: animar(retrato(62, 72, chimenea(), 11), (c, n, a) => { hoguera(c, 30, 60, 1.1, a); llama(c, 7, 19, a); llama(c, 53, 19, a, 2); }),
  mesa_centro: animar(conAire(retrato(46, 34, mesita(), 11), 8), (c, n, a) => vapor(c, 33, 13, 10, a, 1.1)),
  vitrina: retrato(48, 68, vitrina(), 8),
  aparador: retrato(38, 44, aparador(), 8),
  reloj: animar(retrato(22, 62, reloj(), 7), (c, n, a) => pendulo(c, a)),
  planta: retrato(24, 44, planta(), 7),
  lampara: retrato(22, 56, [torno(M.oro, [0, 0, 0], 3, (t) => 6.6 - 3 * t), torno(M.oro, [0, 0, 2], 46, 1.1), bola(M.oro, [0, 0, 22], 1.8), torno(PANTALLA, [0, 0, 44], 17, (t) => 9 - 4 * t, { tono: () => 0 }), barra(M.oro, [5, 6, 38], [5, 6, 45], 0.5), bola(M.oro, [5, 6, 37], 0.9)], 7),
  cama_perro: retrato(44, 28, camaPerro(), 12),
});
