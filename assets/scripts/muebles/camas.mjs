/** Camas de matrimonio, cada una con su colcha y su cabecero, y la litera. */
import { barra, bloque, mullido, retrato } from '../modelo.mjs';
import { M } from '../volumen.mjs';

/** Resto siempre positivo. */
const mod = (a, n) => ((a % n) + n) % n;

/** Arruga una pieza: ondas suaves de `alto` píxeles. */
const arrugar = (pieza, alto = 0.24) => ({ ...pieza, d: (x, y, z) => pieza.d(x, y, z) + alto * Math.sin(x / 3.1 + y / 9) * Math.sin(y / 4.3 - x / 11) });

/** Coordenadas sobre la tela extendida: lo que cuelga por los lados y los pies sigue el dibujo. */
const tela = (pinta, alto, ancho, pies) => (x, y, z) => {
  const cae = Math.max(0, alto - z);
  const lado = Math.abs(x) > ancho / 2 - 1.5;
  return pinta(lado ? x + Math.sign(x) * cae : x, !lado && y > pies - 1.5 ? y + cae : y);
};

const COLCHAS = {
  /** Copos sobre azul. */
  copos: (x, y) => { const [i, j] = [mod(x + (mod(Math.floor(y / 9), 2) ? 6 : 0), 12) - 6, mod(y, 9) - 4.5]; return (Math.abs(i) < 0.8 && Math.abs(j) < 2.2) || (Math.abs(j) < 0.8 && Math.abs(i) < 2.2) ? M.blanco : M.azul; },
  /** Retales cosidos a mano. */
  retales: (x, y) => {
    const [i, j] = [Math.floor((x + 60) / 8), Math.floor((y + 60) / 8)];
    if (mod(x + 60, 8) < 1 || mod(y + 60, 8) < 1) return M.crema;
    return [M.morado, M.mostaza, M.rosa, M.morado, M.hoja][mod(i * 2 + j, 5)];
  },
  /** Cuadros escoceses. */
  cuadros: (x, y) => { const [i, j] = [mod(x + 60, 12) < 4, mod(y + 60, 12) < 4]; return i && j ? M.cuero : i || j ? M.naranja : M.mostaza; },
};

const CABECEROS = {
  /** Arco macizo. */
  arco: (m) => [bloque(m, [0, -27, 4], [48, 4, 25], 1.8), { m, d: (x, y, z) => Math.max(Math.hypot(x / 2.4, z - 24) - 10, Math.abs(y + 27) - 2) * 0.7 }, bloque(m, [0, -25.2, 18], [36, 2, 7], 1)],
  /** Barrotes torneados con bolas. */
  barrotes: (m) => [
    ...[-23, 23].flatMap((x) => [barra(m, [x, -27, 0], [x, -27, 32], 2), mullido(m, [x, -27, 35], [3, 3, 3], 2)]),
    ...[-15, -7.5, 0, 7.5, 15].map((x) => barra(m, [x, -27, 12], [x, -27, 30], 1.1)), barra(m, [-23, -27, 30], [23, -27, 30], 1.7), barra(m, [-23, -27, 16], [23, -27, 16], 1.4),
  ],
  /** Tablones anchos. */
  tablones: (m) => [...[-24, 24].map((x) => bloque(m, [x, -27, 0], [4, 4.4, 34], 1)), ...[13, 20.5, 28].map((z) => bloque(m, [0, -27, z - 1], [46, 2.8, 6.4], 1.1))],
};

const cama = (cabecero, madera, colcha) => {
  const piezas = [
    ...CABECEROS[cabecero](madera),
    bloque(madera, [0, 0, 4], [47, 52, 6], 1.2),
    ...[-21.5, 21.5].map((x) => barra(madera, [x, 25.5, 0], [x, 25.5, 7], 1.9)),
    bloque(M.blanco, [0, 0, 9], [45, 50, 9], 2.6),
    ...[-11, 11].map((x) => arrugar(mullido(M.blanco, [x, -17, 20.5], [10.4, 6.6, 3.8], 2.8), 0.3)),
    // La colcha cae por los lados; la sábana se dobla por encima.
    arrugar(bloque(M.blanco, [0, 9.2, 6], [49, 35.6, 14.5], 3, { color: tela(COLCHAS[colcha], 19, 49, 27) })),
    arrugar(bloque(M.blanco, [0, -6.8, 8], [49.6, 7, 13.6], 2.8), 0.35),
  ];
  return retrato(56, 68, piezas, 21);
};

const litera = () => {
  const [ancho, fondo] = [48, 28];
  const piso = (z, colcha) => [
    bloque(M.pino, [0, 0, z], [ancho - 2, fondo, 6], 1),
    bloque(M.blanco, [0, 0, z + 4], [ancho - 5, fondo - 3, 5.5], 2),
    mullido(M.blanco, [-15, -0.5, z + 11], [5.6, 9, 3], 2.8),
    arrugar(bloque(M.blanco, [6.6, 0, z + 5], [30, fondo - 1.5, 7], 2.6, { color: tela(colcha, z + 11, 99, fondo / 2) }), 0.4),
    arrugar(bloque(M.blanco, [-7, 0, z + 5.4], [5, fondo - 1, 7.4], 2.4), 0.3),
  ];
  const estrellas = (x, y) => (Math.abs(mod(x + (mod(Math.floor(y / 7), 2) ? 4 : 0), 8) - 4) + Math.abs(mod(y, 7) - 3.5) < 1.7 ? M.oro : null);
  return retrato(54, 68, [
    ...piso(5, (x, y) => estrellas(x, y) ?? M.azul), ...piso(34, (x, y) => estrellas(x, y) ?? M.rosa),
    ...[-1, 1].flatMap((i) => [-1, 1].flatMap((j) => { const [x, y] = [(i * ancho) / 2 - i, j * (fondo / 2 - 0.6)]; return [barra(M.madera, [x, y, 0], [x, y, 51], 2), mullido(M.madera, [x, y, 53], [2.7, 2.7, 2.4], 2)]; })),
    // Barandilla y escalera, enganchada a la cama de arriba
    barra(M.madera, [-23, -13.4, 47], [23, -13.4, 47], 1.1),
    barra(M.madera, [-23, 13.4, 47], [8, 13.4, 47], 1.1), barra(M.madera, [-8, 13.4, 40], [-8, 13.4, 47], 1), barra(M.madera, [8, 13.4, 40], [8, 13.4, 47], 1.1),
    ...[10.5, 19.5].map((x) => barra(M.clara, [x, 19.5, 0], [x, 14.8, 47], 1.2)),
    ...[7, 15, 23, 31, 39].map((z) => barra(M.clara, [10.5, 19.5 - z * 0.1, z], [19.5, 19.5 - z * 0.1, z], 1)),
  ], 15);
};

export const camas = () => ({
  cama_doble: cama('arco', M.madera, 'copos'),
  cama_abuelos: cama('barrotes', M.oscura, 'retales'),
  cama_tios: cama('tablones', M.pino, 'cuadros'),
  litera: litera(),
});
