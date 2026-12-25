/** Muebles: jardín, piscina y cabaña, menos las plantas. */
import { regaloDorado } from '../efectos.mjs';
import { Lienzo, ruido } from '../lienzo.mjs';
import { barra, bloque, bola, girar, llevar, mullido, retrato, torno, vaciar, veta } from '../modelo.mjs';
import { M } from '../volumen.mjs';
import { PANTALLA } from './dormitorios.mjs';
import { animar, chorro, conAire, hoguera, humo, llama, onda } from './animado.mjs';

const mod = (a, n) => ((a % n) + n) % n;
const NEGRO = M.carbon.map(() => '#1a0f1c');
const nieve = (sitio, tam, forma = 2.4) => mullido(M.nieve, sitio, tam, forma);
/** Superficie irregular: rocas y nieve amontonada. */
const rugosa = (pieza, alto, k) => ({ ...pieza, d: (x, y, z) => pieza.d(x, y, z) + alto * Math.sin(x * k + 1) * Math.sin(y * k * 1.2 + z * k) });

/** Taza de fuente con agua helada, borde nevado y carámbanos. */
const OVAL = 0.72;
const taza = (z, radio, alto, carambanos) => [
  vaciar(torno(M.piedra, [0, 0, z], alto, (t) => radio * (0.66 + 0.34 * Math.sqrt(t)), {}, OVAL), torno(M.agua, [0, 0, z + alto - 4], 9, radio - 3, {}, OVAL), M.piedra),
  torno(M.agua, [0, 0, z + alto - 5], 3, radio - 2.8, { tono: (x, y) => (ruido(Math.floor(x / 4), Math.round(y / 2), 5) > 0.84 ? 0.2 : 0) }, OVAL),
  ...Array.from({ length: carambanos }, (_, i) => { const a = (i / carambanos) * Math.PI * 2; const [x, y] = [Math.cos(a) * (radio - 0.4), Math.sin(a) * (radio - 0.4) * OVAL]; const l = 4 + ruido(i, carambanos, 7) * 8; return torno(M.agua, [x, y, z + alto - l - 1], l, (t) => 0.4 + 1.1 * t, { fino: true, tono: () => 0.2 }); }),
];

const fuente = () => [
  ...taza(0, 40, 14, 0), torno(M.piedra, [0, 0, 8], 7, (t) => 11 - 3 * t), torno(M.piedra, [0, 0, 14], 28, (t) => 5.6 + 1.4 * Math.cos(t * 9)),
  ...taza(40, 24, 8, 22), torno(M.piedra, [0, 0, 46], 24, (t) => 4 + 0.8 * Math.cos(t * 9)), ...taza(69, 13, 6, 14),
  torno(M.agua, [0, 0, 73], 10, (t) => 2.6 - t, { tono: () => 0.12 }), bola(M.agua, [0, 0, 85], 5.4, { tono: () => 0.12 }), nieve([-1, 0, 89.4], [3.6, 3.6, 1.8]),
  ...[[-30, 18, 14.4, 9], [24, 22, 14.4, 9], [35, -11, 14.4, 7], [-34, -12, 14.4, 6]].map(([x, y, z, k]) => nieve([x, y, z], [k, 3.6, 2.2])), nieve([-15, 13, 48.4], [6, 2.6, 1.8]), nieve([18, 10.6, 48.4], [5, 3, 1.8]), nieve([-7, 7, 75.4], [4, 2, 1.4]),
];

/** Muñeco de nieve, a medio vestir o terminado. Sin chistera, lleva de sombrero el regalo dorado. */
const muneco = ({ nariz, bufanda, chistera }) => [
  rugosa(bola(M.nieve, [0, 0, 9.6], [11.4, 10.6, 10.2]), 0.2, 0.7), bola(M.nieve, [0, 0, 24], [8.6, 8, 7.8]), bola(M.nieve, [0, 0, 36], [7.6, 7, 7]),
  ...(chistera ? [torno(M.carbon, [0, 0, 43], 1.6, 7.8), torno(M.carbon, [0, 0, 43.6], 11, (t) => 5 + 0.6 * t), torno(M.rojo, [0, 0, 44.4], 2.6, 5.6), bola(M.hoja, [3.6, 4.4, 46], 1.6), nieve([-1.2, 0, 54.8], [3.8, 3.8, 1.4])] : []),
  ...[-2.6, 2.6].map((x) => bola(NEGRO, [x, 6.2, 38.4], 1.25, { fino: true })), ...(nariz ? [barra(M.naranja, [0, 5.6, 35.6], [2.4, 12.6, 35], 1.3)] : []),
  ...(bufanda ? [torno(M.rojo, [0, 0, 28.6], 3.6, 6.8), barra(M.rojo, [4, 6.4, 29], [5.6, 8.6, 18.6], 1.9, { color: (x, y, z) => (mod(z, 5) < 1.4 ? M.crema : null) })] : []),
  ...[[24, 8.4], [15.4, 9.4], [9.4, 11]].map(([z, y]) => bola(NEGRO, [-1.5, y, z], 1.2, { fino: true })),
  barra(M.oscura, [-7, 1, 26], [-17, 3, 34], 0.9), barra(M.oscura, [-14, 2.4, 31.6], [-14.6, 3, 36.6], 0.7), barra(M.oscura, [7, 1, 26], [17, 3, 33], 0.9), barra(M.oscura, [14, 2.4, 31], [17.4, 3, 28.6], 0.7),
];

const conRegalo = (piezas) => {
  const c = retrato(38, 54, piezas, 9);
  const r = regaloDorado();
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (r.alpha(x, y)) {
    const i = (y * r.w + x) * 4;
    c.data.set(r.data.subarray(i, i + 4), ((y + 2) * c.w + x + 11) * 4);
  }
  return c;
};

/** Trineo de tablas con patines curvados y cuerda. */
const trineo = () => {
  const patin = (y) => [barra(M.oro, [-19, y, 1.4], [13, y, 1.4], 1.2), barra(M.oro, [13, y, 1.4], [19, y, 5], 1.2), barra(M.oro, [19, y, 5], [20.4, y, 11], 1.2), barra(M.oro, [20.4, y, 11], [17, y, 14], 1.2)];
  return [
    ...[-8, 8].flatMap((y) => [...patin(y), ...[-13, 0, 11].map((x) => barra(M.oscura, [x, y, 1.4], [x, y * 0.86, 10], 1.1))]),
    ...[-7.4, -2.5, 2.5, 7.4].map((y) => bloque(M.rojo, [-1, y, 9.6], [38, 4.3, 2.4], 0.8, { tono: veta })), ...[-14, 11].map((x) => bloque(M.rojo, [x, 0, 8.4], [3, 18, 1.6], 0.5)),
    barra(M.crema, [17, -8, 14], [17, 8, 14], 0.8), nieve([-9, -2, 12.4], [8, 6, 2]), nieve([5, 3, 12.2], [4, 3, 1.2]),
  ];
};

/** Leñera: troncos apilados bajo un tejadillo cargado de nieve. */
const lenera = () => [
  bloque(M.oscura, [0, -11, 2], [58, 3, 42], 0.6, { tono: veta }), bloque(M.madera, [0, 0, 0], [64, 24, 4], 0.8, { tono: veta }), ...[-30, 30].flatMap((x) => [-9.6, 9.6].map((y) => bloque(M.madera, [x, y, 0], [4, 4, 46], 0.9, { tono: veta }))),
  ...Array.from({ length: 5 }, (_, f) => Array.from({ length: 7 - (f % 2) }, (_, i) => {
    const [x, z, r] = [-24.6 + i * 8.2 + (f % 2) * 4.1, 8 + f * 7, 3.2 + ruido(i, f, 3) * 0.4];
    const fin = 6 + ruido(i, f, 9) * 3;
    return { m: M.madera, d: (a, b, c) => Math.max(Math.hypot(a - x, c - z) - r, Math.abs(b + 3) - fin - 3) * 0.8, color: (a, b, c) => { const k = Math.hypot(a - x, c - z); return b > fin - 0.4 && k < r - 0.9 && k > 0.8 ? M.clara : null; }, tono: (a, b) => (b > fin - 0.4 ? 0.24 : 0), fino: true };
  })).flat(),
  bloque(M.madera, [0, 0, 44], [68, 28, 3], 0.8, { tono: veta }), rugosa(bloque(M.nieve, [0, 0, 46.4], [68, 28, 8], 3.8), 0.35, 0.35), ...[-26, -21, -6, 13, 24, 28].map((x, i) => torno(M.agua, [x, 13.4, 44 - 3 - (i % 3) * 2], 4 + (i % 3) * 2, (t) => 0.3 + t, { fino: true, tono: () => 0.2 })),
];

const farola = () => [
  torno(M.hierro, [0, 0, 0], 4, (t) => 7 - 2.4 * t), torno(M.hierro, [0, 0, 3], 8, (t) => 4 - 1.8 * t), torno(M.hierro, [0, 0, 8], 40, 1.7), torno(M.hierro, [0, 0, 24], 2, 2.6), torno(M.hierro, [0, 0, 46], 3, (t) => 2 + 3 * t),
  torno(PANTALLA, [0, 0, 49], 12, (t) => 4.2 + 1.2 * t, { tono: () => 0.22 }), ...[45, 135].map((g) => { const [x, y] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)]; return barra(M.hierro, [x * 4.6, y * 4.6, 49], [x * 5.8, y * 5.8, 61], 0.6); }),
  torno(M.hierro, [0, 0, 60.6], 5, (t) => 6.2 - 4 * t), nieve([-0.4, 0, 64.8], [4.4, 4.4, 2.2]),
  ...[-1, 1].flatMap((i) => [bola(M.rojo, [i * 3.4, 2.4, 33], [2.9, 1.5, 2.2]), barra(M.rojo, [i, 2.6, 32], [i * 2.8, 3, 24], 1.1)]), bola(M.rojo, [0, 3.2, 33], 1.5),
];

const tocon = () => [
  torno(M.madera, [0, 0, 0], 13, (t) => 9.4 + 2.6 * (1 - t) ** 3, { color: (x, y, z) => { const k = Math.hypot(x, y); return z > 12.6 && k < 8.6 ? (mod(k, 2.6) < 0.8 ? M.madera : M.clara) : null; }, tono: (x, y, z) => (z < 12 && mod(Math.atan2(y, x) * 5, 1) < 0.22 ? -0.18 : 0) }),
  ...[25, 95, 150, 270].map((g) => { const [x, y] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)]; return barra(M.madera, [x * 9, y * 9, 3], [x * 13.4, y * 13, 0], 2.2); }), nieve([-3.6, -3, 13.4], [7, 5, 2.4]),
];

const CAJA = (x, y) => (Math.abs(x) < 2 && y ? M.crema : null);
/** Caja de mudanza precintada. */
const caja = (w, f, h, sitio, g) => llevar(girar([bloque(M.carton, [0, 0, 0], [w, f, h], 0.6, { color: (x, y, z) => (z > h - 0.6 || (y > f / 2 - 0.6 && z > h - 6) ? CAJA(x, true) : null), tono: (x, y, z) => (z > h - 0.4 && Math.abs(y) < 0.5 ? -0.12 : 0) })], g), sitio);

/** Chimenea de la cabaña: cantos encajados, repisa de tronco y tiro nevado. */
const chimenea = () => {
  const canto = { tono: (x, y, z) => { const f = Math.floor(z / 7); const i = Math.floor((x + (f % 2) * 5 + 60) / 10); return mod(z, 7) < 1 || mod(x + (f % 2) * 5 + 60, 10) < 1 ? -0.26 : ruido(i, f, 4) * 0.26 - 0.02; } };
  const boca = { d: (x, y, z) => Math.max(Math.abs(x) - 12, Math.hypot(Math.max(0, Math.abs(x) - 4), Math.max(0, z - 18)) - 8.4, -z, 2 - y) };
  return [
    vaciar(bloque(M.piedra, [0, 0, 0], [50, 17, 42], 1.4, canto), boca, NEGRO), { m: M.piedra, d: (x, y, z) => Math.max(boca.d(x, 9, z) - 2.8, -boca.d(x, 9, z), Math.abs(y - 8.4) - 1.2) * 0.8, tono: () => 0.22 },
    bloque(M.piedra, [0, -4, 42], [24, 10, 32], 1.4, canto), bloque(M.madera, [0, 1, 41], [55, 20, 4], 1.6, { tono: veta }), bloque(M.piedra, [0, 10, 0], [40, 6, 2], 0.7), nieve([0, -4, 74], [14.4, 7.4, 3.4], 4),
    torno(M.oro, [-20, 3, 45], 1.2, 2.8), torno(M.rojo, [-20, 3, 46], 9, 1.7), bola(M.azul, [19, 3, 50], 4.6), bola(M.oro, [19, 3, 55], 1.1),
  ];
};

/** El agua rebosa de cada taza y cae en la de abajo: [x, altura del borde, radio, altura del agua donde cae]. */
const CHORROS = [[-19, 48, 24, 12, 2], [-6, 48, 24, 12, 1], [8, 48, 24, 12, 2], [18, 48, 24, 12, 1], [-7, 75, 13, 46, 1], [6, 75, 13, 46, 1]];
const agua = (c, n) => {
  const [S, C] = [0.682, 0.731];
  const caidas = CHORROS.map(([x, z, radio, abajo, ancho], i) => {
    const y = Math.sqrt(radio * radio - x * x) * OVAL + 1;
    return [42 + x, 69 + y * S - z * C, 69 + y * S - abajo * C, ancho, i];
  });
  for (const [x, , y1, ancho, i] of caidas) for (const d of [0, 0.5]) onda(c, x, y1, ancho * 2 + 3, (n / 8 + d + i * 0.25) % 1);
  for (const [x, y0, y1, ancho] of caidas) chorro(c, x, y0, y1, n, ancho);
};

/** La luz respira dentro del cristal y deja un halo en el aire. */
const farol = (c, n, a) => {
  const k = 0.5 + 0.5 * Math.sin(a);
  for (let y = 0; y < 34; y++) for (let x = 0; x < c.w; x++) {
    const d = Math.hypot(x - 14.5, y - 17);
    const o = (y * c.w + x) * 4;
    if (!c.alpha(x, y)) { if (d + ((x + y) % 2) * 1.2 < 12.5 + k * 1.5) c.px(x, y, '#ffc860', d < 9 ? 62 + k * 26 : 30 + k * 14); }
    else if (c.data[o] > 190 && c.data[o] > c.data[o + 2] + 50 && d < 8) { if (Math.hypot((x - 14.5) * 1.5, y - 17.5) < 3 + k * 1.8) c.px(x, y, '#fff8d8'); }
  }
};

export const exterior = () => ({
  /** Destello que recorre el hielo en diagonal. Quieto no se ve. */
  reflejo: animar(new Lienzo(26, 14), (c, n) => {
    const largo = [0, 0, 0, 5, 11, 15, 9, 4][n];
    const inicio = [0, 0, 0, 0, 0, 3, 11, 17][n];
    for (let i = inicio; i < inicio + largo; i++) {
      const y = 12 - i * 0.55;
      c.px(3 + i, y, '#ffffff', 220).px(4 + i, y + 1, '#ffffff', 90);
      if (i > inicio + 2 && i < inicio + largo - 2) c.px(6 + i, y + 3, '#ffffff', 150);
    }
  }),
  fuente: animar(retrato(84, 92, fuente(), 23), agua),
  muneco_nieve: retrato(38, 54, muneco({ nariz: true, bufanda: true, chistera: true }), 9),
  muneco_sin_nada: conRegalo(muneco({})),
  muneco_con_nariz: conRegalo(muneco({ nariz: true })),
  muneco_con_bufanda: conRegalo(muneco({ bufanda: true })),
  trineo: retrato(46, 28, trineo(), 9),
  lenera: retrato(72, 66, lenera(), 12),
  farola: animar(retrato(30, 64, farola(), 7), farol),
  tocon: retrato(32, 30, tocon(), 11),
  piedra: retrato(30, 28, [rugosa(mullido(M.piedra, [0, 0, 5], [13, 10, 9], 2.6), 0.9, 0.42), rugosa(mullido(M.piedra, [-8, 5, 3], [6, 5, 5], 2.6), 0.6, 0.6), nieve([-1, -2, 12.6], [8.6, 6.4, 2.6])], 10),
  escalerilla: retrato(24, 38, [...[-8, 8].flatMap((x) => [barra(M.metal, [x, 0, 0], [x, 0, 34], 1.3), barra(M.metal, [x, 0, 34], [x, -4, 38], 1.3), barra(M.metal, [x, -4, 38], [x, -8, 34], 1.3)]), ...[6, 15, 24].map((z) => bloque(M.metal, [0, 0.4, z], [15, 3.4, 1.8], 0.6))], 3),
  cajas: retrato(42, 48, [...caja(20, 15, 18, [-8.4, 0, 0], 4), ...caja(17, 14, 15, [10.6, 1, 0], -9), ...caja(18, 13, 14, [-2, -1, 18], -14)], 9),
  chimenea_piedra: animar(conAire(retrato(60, 70, chimenea(), 11), 30), (c, n, a) => { hoguera(c, 29, 88, 1, a); llama(c, 9, 50, a); humo(c, 30, 31, 27, a); }),
});
