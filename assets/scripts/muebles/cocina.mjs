/** Muebles: cocina y recibidor. */
import { barra, bloque, bola, mullido, pintar, puerta, retrato, torno, vaciar, veta } from '../modelo.mjs';
import { animar, conAire, vapor } from './animado.mjs';
import { Lienzo } from '../lienzo.mjs';
import { M, dibujo } from '../volumen.mjs';

const BRASA = ['#d8602c', '#f0803a', '#f0803a', '#ffa84a', '#ffc84a', '#ffe08a'];
const piedra = { color: (x, y) => ((Math.round(x * 5 + y * 3) % 11 === 0) ? M.blanco : null) };

/** Módulo de 16 píxeles: sigue por los lados, para que unos y otros parezcan una sola encimera. */
const modulo = (piezas, m = M.verde) => {
  const base = [bloque(M.carbon, [0, -1, 0], [40, 12, 3], 0.3), bloque(m, [0, 0, 2], [40, 13, 19], 0.3)];
  return pintar(new Lienzo(16, 34), [...base, ...piezas], 8, 29);
};
const tapa = bloque(M.crema, [0, 0, 20.5], [40, 14.6, 2.6], 0.7, piedra);
const puertas = [...puerta(M.verde, [-4, 6.4, 4], [7, 14], [2, 10]), ...puerta(M.verde, [4, 6.4, 4], [7, 14], [-2, 10])];

const horno = () => modulo([
  bloque(M.metal, [0, 0.4, 2], [15.6, 13.4, 20], 0.6, { color: (x, y, z) => (y > 6 && Math.abs(x) < 5 && z > 6 && z < 13 ? BRASA : y > 6 && Math.abs(x) < 6.2 && z > 4.6 && z < 14.4 ? M.carbon : y > 6 && z > 18 && Math.abs(Math.abs(x) - 4) < 1.1 ? M.rojo : null) }),
  bloque(M.carbon, [0, 0, 21.6], [15, 13, 1.6], 0.5), barra(M.metal, [-5, 7.8, 16], [5, 7.8, 16], 0.7),
  torno(M.azul, [-0.4, -1, 23], 8, 5), torno(M.naranja, [-0.4, -1, 30.6], 0.8, 4), barra(M.azul, [4, -1, 28.6], [8, 1, 28.6], 0.8), tapa,
]);

const isla = () => [
  bloque(M.oscura, [0, -1, 0], [54, 21, 3], 0.5), bloque(M.pino, [0, 0, 2], [58, 23, 21], 0.8, { tono: veta }),
  bloque(M.clara, [0, 0, 22], [62, 27, 3.4], 1.1, { tono: veta }),
  ...[-19, 0, 19].flatMap((x) => [...puerta(M.pino, [x, 11.4, 15], [17, 6], [0, 3]), ...puerta(M.pino, [x, 11.4, 4], [17, 10], [6, 7])]),
  // Masa, rodillo, bol y galletas: Elisa no para
  torno(M.blanco, [-20, 0, 25.4], 1.4, (t) => 5 + 2.2 * t), ...[[-22, -1.6], [-18, -1.6], [-20, 1.8]].map(([x, y]) => torno(M.pino, [x, y, 26.6], 1.4, 2.1)),
  vaciar(torno(M.azul, [1, -2, 25.4], 7, (t) => 3.6 + 3.2 * Math.sqrt(t)), torno(M.crema, [1, -2, 29.5], 6, 5.4), M.crema), barra(M.clara, [2, -2, 28], [7, -4, 37], 0.8),
  bola(M.crema, [18, 3, 25.6], [7.5, 5, 1.6]), barra(M.madera, [12, 5.4, 28], [24, 1, 28], 1.7), barra(M.rojo, [9.6, 6.3, 28], [26.4, 0.1, 28], 0.8),
];

const nevera = () => [
  bloque(M.blanco, [0, 0, 1], [19, 13, 54], 2.4, { color: (x, y, z) => (y > 5.5 && x > -6 && x < -0.4 && z > 23 && z < 31 ? (z > 30 ? M.rojo : Math.abs(x + 3.2) < 1.3 && z < 28 && z > 25 ? M.verde : M.crema) : null), tono: (x, y, z) => (y > 5 ? 0.14 : 0) - (Math.abs(z - 35) < 0.7 ? 0.4 : 0) }),
  barra(M.metal, [6.4, 8, 39], [6.4, 8, 48], 0.9), barra(M.metal, [6.4, 8, 20], [6.4, 8, 31], 0.9), bola(M.oro, [-3, 6.6, 45], [1.8, 1, 1.8]), bloque(M.carbon, [0, 0, 0], [16, 11, 2], 0.4),
];

const barril = () => {
  const panza = (t) => 7.4 + 2.2 * Math.sin(t * Math.PI);
  const aro = (z) => z < 3 || (z > 7 && z < 10) || (z > 18 && z < 21) || z > 25.4;
  return [
    vaciar(torno(M.madera, [0, 0, 0], 28, panza, { color: (x, y, z) => (aro(z) ? M.metal : null), tono: (x, y, z) => (!aro(z) && Math.abs((((Math.atan2(y, x) * 9.6) / 3.6 + 40) % 1) - 0.5) < 0.12 ? -0.2 : 0) }), torno(M.clara, [0, 0, 26.4], 4, 6.3), M.clara),
    bola(M.oscura, [2, 1, 26.6], [1.1, 1.1, 0.7]),
  ];
};

export const cocina = () => ({
  nevera: retrato(24, 54, nevera(), 7),
  encimera: modulo([tapa, ...puertas, torno(M.rojo, [-0.5, -1, 23], 7.4, 4.2), torno(M.crema, [-0.5, -1, 30], 1.6, 4.6), bola(M.rojo, [-0.5, -1, 32.4], 1.2)]),
  encimera_tarta: modulo([tapa, ...puertas, torno(M.metal, [-0.5, 0, 23], 1.2, 7), torno(M.oscura, [-0.5, 0, 24], 5, 5.8), torno(M.rosa, [-0.5, 0, 28.6], 1.6, 6.1), ...[[-3, 0], [2, -2], [1.4, 2.4]].map(([x, y]) => bola(M.rojo, [x, y, 31], 1.3))]),
  horno: animar(conAire(horno(), 14), (c, n, a) => vapor(c, 7.5, 18, 14, a, 2.5)),
  fregadero: modulo([vaciar(tapa, bloque(M.agua, [0, 0.6, 18], [12, 8, 9], 1.4), M.metal), bloque(M.agua, [0, 0.6, 21], [12, 8, 0.8], 0.3), ...puertas, barra(M.metal, [0, -5, 23], [0, -5, 31], 0.9), barra(M.metal, [0, -5, 31], [0, 0, 31], 0.9), barra(M.metal, [0, 0, 31], [0, 0, 29], 0.9)]),
  isla_cocina: retrato(66, 46, isla(), 12),
  barril: retrato(24, 38, barril(), 9),
  perchero: dibujo(28, 56, (c) => {
    pintar(c, [torno(M.oscura, [0, 0, 0], 2.6, (t) => 7 - 3 * t), torno(M.madera, [0, 0, 2], 54, 1.4), ...[0, 90, 180, 270].map((g) => { const [x, y] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)]; return barra(M.madera, [0, 0, 51], [x * 7, y * 7, 55], 0.9); }),
      // Abrigos con hombros, manga y botones
      mullido(M.rojo, [-6.6, 1, 38], [4.8, 3.4, 13], 3), mullido(M.rojo, [-9.4, 2.6, 40], [2, 2.2, 9], 2.4), bloque(M.blanco, [-6.6, 1, 24.6], [9, 7, 2.6], 1.1),
      mullido(M.azul, [6.8, 1, 39.5], [4.8, 3.4, 11.5], 3), mullido(M.azul, [9.6, 2.6, 41], [2, 2.2, 8], 2.4), ...[36, 41, 46].map((z) => bola(M.oro, [5.6, 4.6, z], 0.9)),
      mullido(M.mostaza, [0.4, 4.6, 40], [2, 1.2, 9], 3), bola(M.hoja, [0, 0, 57], [5, 4.4, 3]), bola(M.blanco, [0, 0, 60.4], 1.6)], 14, 50);
  }),
});
