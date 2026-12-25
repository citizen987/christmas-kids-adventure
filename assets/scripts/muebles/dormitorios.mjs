/** Muebles: dormitorios, menos las camas. */
import { barra, bloque, bola, girar, llevar, mullido, puerta, retrato, torno, vaciar, veta } from '../modelo.mjs';
import { M } from '../volumen.mjs';

/** Tela encendida: la luz sale de dentro. */
export const PANTALLA = ['#c07a2c', '#e8a844', '#ffcc68', '#ffde88', '#ffefb0', '#fffbe0'];
const LOMOS = [M.rojo, M.azul, M.oro, M.verde, M.morado, M.naranja];

/** Cuerpo de un mueble alto, con zócalo y cornisa. */
export const cuerpo = (m, [w, f, h]) => [
  bloque(m, [0, 0, 0], [w - 1, f - 0.6, 4], 0.5), bloque(m, [0, 0, 3], [w - 2, f - 1.6, h - 5], 0.6, { tono: veta }), bloque(m, [0, 0.3, h - 2.6], [w + 1, f + 1, 3], 1, { tono: veta }),
];

/** Balda con libros de distinto alto; alguno, caído sobre el de al lado. */
const libros = (r, x0, x1, y, z) => {
  const fila = [];
  for (let x = x0; x < x1 - 2; ) {
    const w = 2 + Math.floor(r() * 2);
    const h = 8 + Math.floor(r() * 3.4);
    const m = LOMOS[Math.floor(r() * 6)];
    if (r() > 0.12) fila.push(bloque(m, [x + w / 2, y, z], [w - 0.15, 6, h], 0.35, { color: (_, b, c) => (b > y + 2 && Math.abs(c - z - h * 0.72) < 0.7 ? M.oro : null), tono: () => 0.14 }));
    x += w;
  }
  return fila;
};

const estanteria = (r) => {
  const [caja, ...resto] = [bloque(M.madera, [0, 0, 3], [31, 11, 49], 0.6, { tono: veta })];
  const vacia = [5, 20, 35].reduce((p, z) => vaciar(p, bloque(M.oscura, [0, 3, z], [27, 11, 13], 0.3), M.oscura), caja);
  return [
    vacia, ...resto, bloque(M.madera, [0, 0, 0], [32, 11.6, 4], 0.5), bloque(M.madera, [0, 0.3, 51], [33.6, 12.6, 2.8], 1, { tono: veta }),
    ...[5, 20, 35].flatMap((z) => libros(r, -13, 13, 1.4, z)),
    bola(M.azul, [-10, 0, 57.4], 3.4), bola(M.oro, [-10, 0, 54.6], [2, 2, 1]), bola(M.rojo, [10, 1, 56], 2.6),
  ];
};

const mesilla = () => [
  ...cuerpo(M.madera, [15, 11, 17]), ...puerta(M.madera, [0, 5, 8], [11, 6]), ...puerta(M.madera, [0, 5, 3], [11, 4.4]),
  torno(M.oro, [0, 0, 17], 9, (t) => 2.8 - 2 * Math.sin(Math.min(1, t * 1.6) * 1.57)), torno(PANTALLA, [0, 0, 25], 10, (t) => 6 - 2.6 * t),
];

const oso = (m) => [
  bola(m, [0, 0, 4.4], [4.4, 3.8, 4.6]), bola(m, [0, 0.6, 10.6], [4, 3.6, 3.7]), ...[-3.2, 3.2].map((x) => bola(m, [x, 0, 13.6], [1.6, 1.2, 1.6])), bola(M.crema, [0, 3.8, 9.8], [1.8, 1.1, 1.4]),
  ...[-1.6, 1.6].map((x) => bola(M.carbon, [x, 4, 11.8], 0.6)), ...[-4, 4].map((x) => bola(m, [x, 2, 5], [1.6, 2, 2.6])),
];

const juguetes = () => [
  vaciar(bloque(M.rojo, [0, 0, 0], [31, 14, 17], 1, { color: (x, y, z) => (y > 6 && Math.abs(Math.abs(x) - 11) < 1.1 ? M.oro : y > 6 && Math.hypot(x, z - 9) < 3.4 ? M.oro : null) }), bloque(M.oscura, [0, 0, 8], [28, 11, 20], 0.5), M.oscura),
  // Tapa abierta contra la pared
  bloque(M.rojo, [0, -8.4, 14], [32, 2, 13], 0.8, { color: (x) => (Math.abs(Math.abs(x) - 11) < 1.1 ? M.oro : null) }),
  bola(M.mostaza, [-8, 0, 18], 6, { color: (x, y, z) => (Math.abs(z - 18 + x * 0.3) < 1.5 ? M.rojo : null) }), ...llevar(oso(M.clara), [5, 0, 13]), bloque(M.azul, [12, 2, 12], [4, 4, 8], 0.5),
];

/** Maletas de viaje, de cuero con correas; la de arriba, algo girada. */
const maletas = () => {
  const maleta = (w, f, h, m) => [
    bloque(m, [0, 0, 0], [w, f, h], 1.8, { color: (x, y, z) => (Math.abs(Math.abs(x) - w * 0.3) < 1.5 ? M.oro : Math.abs(z - h * 0.62) < 0.6 && y > 0 ? M.metal : null) }),
    ...[-1, 1].flatMap((i) => [-1, 1].map((j) => bola(M.oscura, [(i * (w - 2)) / 2, (j * (f - 2)) / 2, h - 1], 1.4))),
  ];
  return [...maleta(29, 17, 15, M.azul), ...llevar(girar([...maleta(21, 13, 11, M.cuero), barra(M.oscura, [-3, 0, 11], [-3, 0, 13.4], 0.8), barra(M.oscura, [3, 0, 11], [3, 0, 13.4], 0.8), barra(M.oscura, [-3, 0, 13.4], [3, 0, 13.4], 0.9)], 9), [0, -1, 15])];
};

export const dormitorios = (r) => ({
  mesilla: retrato(18, 36, mesilla(), 6),
  armario: retrato(36, 54, [
    ...cuerpo(M.madera, [32, 13, 54]), ...puerta(M.madera, [-7.2, 5.8, 16], [13.6, 33], [4.6, 15]), ...puerta(M.madera, [7.2, 5.8, 16], [13.6, 33], [-4.6, 15]),
    ...puerta(M.madera, [0, 5.8, 5], [28, 9], null), ...[-6, 6].map((x) => bola(M.oro, [x, 7.2, 9.6], 1.15, { fino: true })), bloque(M.carton, [-6, 0, 54.4], [13, 9, 5], 0.6),
  ], 7),
  estanteria: retrato(36, 54, estanteria(r), 7),
  juguetes: retrato(36, 36, juguetes(), 8),
  puf: retrato(28, 26, [
    torno(M.morado, [0, 0, 0], 13, (t) => 12.6 * Math.sqrt(Math.max(0.05, Math.sin(0.5 + t * 2.3))), { tono: (x, y, z) => (Math.abs((((Math.atan2(y, x) / Math.PI) * 4 + 8.5) % 1) - 0.5) < 0.07 && Math.hypot(x, y) > 2 ? -0.24 : 0) }),
    bola(M.oro, [0, 0, 13], [1.6, 1.6, 0.9]),
  ], 11),
  maletas: retrato(34, 36, maletas(), 9),
});
