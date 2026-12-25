/** Muebles: sala de juegos. */
import { barra, bloque, bola, girar, llevar, retrato, torno, vaciar, veta } from '../modelo.mjs';
import { M } from '../volumen.mjs';

const TRONERAS = [-37, 0, 37].flatMap((x) => [-19, 19].map((y) => [x, y]));

const billar = () => {
  const [z, marco] = [16, bloque(M.madera, [0, 0, 16], [82, 46, 11], 2, { tono: veta })];
  const tablero = vaciar(marco, bloque(M.verde, [0, 0, 24], [71, 35, 9], 1), M.verde);
  const agujero = (x, y) => TRONERAS.some(([a, b]) => Math.hypot(x - a, y - b) < 3.6);
  const rombo = (x, y) => (Math.abs(Math.abs(y) - 20.6) < 0.6 && Math.abs(((x + 60) % 12) - 6) < 0.7);
  return [
    { ...tablero, color: (x, y, h) => (h > 22 && agujero(x, y) ? M.carbon.map(() => '#1a0f1c') : h > 26 && rombo(x, y) ? M.crema : tablero.color(x, y, h)) },
    bloque(M.oscura, [0, 0, z - 3], [74, 38, 4], 1),
    ...[-33, 33].flatMap((x) => [-16, 16].map((y) => torno(M.madera, [x, y, 0], 14, (t) => 2.6 + 1.6 * Math.abs(Math.sin(t * 5)) + t))),
    // Bolas a medio romper y taco apoyado en la banda
    ...[[-22, 0], [-17.6, -2.6], [-17.6, 2.6], [-13.2, -5.2], [-13.2, 0], [-12.6, 5.6], [-3, -9]].map(([x, y], i) => bola([M.oro, M.azul, M.rojo, M.morado, M.naranja, M.verde.map((_, k) => M.agua[k]), M.rosa][i], [x, y, 26.4], 2.5)),
    bola(M.blanco, [14, 5, 26.4], 2.5),
    barra(M.crema, [18, 7, 27], [40, 17, 29], 0.8), barra(M.oscura, [40, 17, 29], [52, 22.6, 30], 1.2),
  ];
};

/** Montón de juegos de mesa, cada caja girada a su aire. */
const cajas = () => {
  const caja = (z, w, m, g, n) => llevar(girar([
    bloque(m, [0, 0, 0], [w, 18, 6.6], 0.8, { color: (x, y, h) => (y > 8 && Math.abs(h - 3.4) < 1.3 && Math.abs(x) < w / 2 - 5 ? M.crema : h > 6 && Math.abs(x) + Math.abs(y) < n ? M.crema : null) }),
    bloque(m, [0, 0, 5.2], [w + 1, 19, 2], 0.6),
  ], g), [0, 0, z]);
  return [...caja(0, 27, M.azul, 4, 0), ...caja(7.6, 25, M.oro, -7, 0), ...caja(15.2, 21, M.rojo, 9, 5)];
};

export const juegos = () => ({
  billar: retrato(88, 60, billar(), 18),
  cajas_juegos: retrato(36, 36, cajas(), 11),
});
