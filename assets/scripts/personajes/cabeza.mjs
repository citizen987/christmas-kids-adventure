/** Cabeza en volumen: cráneo, orejas, nariz, peinados y barbas. `z0` es la altura de su centro. */
import { ruido } from '../lienzo.mjs';
import { bola } from '../modelo.mjs';
import { M, rampa } from '../volumen.mjs';

export const PIEL = rampa('#f0bb92', '#6e2c48', '#fff2d6');
const { abs, max, min, hypot, atan2 } = Math;

/** Mechones: rayas finas que bajan desde la coronilla, y un brillo a media altura. */
const mechones = (z0, rz, n = 9) => (x, y, z) => {
  const raya = ruido(Math.round(atan2(x, y) * n), 3, 71) - 0.5;
  const w = (z - z0) / rz;
  return raya * 0.24 + (w > 0.4 && w < 0.75 ? 0.12 : 0) + 0.04;
};

export function cabeza(o, z0) {
  const [rx, ry, rz] = o.cabeza;
  // Mandíbula algo más estrecha que las sienes
  const craneo = (x, y, z, g = 0) => {
    const w = (z - z0) / rz;
    const k = w < 0 ? 1 - 0.16 * w * w : 1;
    const n = (abs(x / (rx * k + g)) ** 2.6 + abs(y / (ry * k + g)) ** 2.6 + abs((z - z0) / (rz + g)) ** 2.6) ** (1 / 2.6);
    return (n - 1) * min(rx, ry, rz) * 0.72;
  };
  const u = (x) => x / rx;
  const w = (z) => (z - z0) / rz;
  const tono = mechones(z0, rz);
  const pelo = (d, extra = {}) => ({ m: o.pelo, tono, d, ...extra });
  /** Casquete de grosor `g`, sin lo que quede dentro de la cara: por delante y por debajo de `linea(x)`. */
  const casquete = (g, linea, atras = 0.2, nuca = -0.55) => pelo((x, y, z) => max(
    craneo(x, y, z, g),
    min(y - ry * atras, (linea(u(x)) - w(z)) * rz) * 0.8,
    (nuca - w(z)) * rz * 0.8,
  ));
  /** Melena hasta la altura `fin`: rodea la cabeza y deja la cara libre entre `x` = ±`cara`. */
  const melena = (fin, { g = 1.3, cara = 0.8, vuelo = 0, onda = 0 } = {}) => pelo((x, y, z) => {
    const h = (z0 - z) / (z0 - fin);
    const r = 1 + vuelo * max(0, h) + (onda ? onda * Math.sin(z * 1.15 + abs(x) * 0.5) : 0);
    const k = hypot(x / ((rx + g) * r), (y + 0.6) / ((ry + g * 0.6) * (h > 0.55 ? 0.86 : 1)));
    return max((k - 1) * rx * 0.75, z - z0 - rz * 0.35, fin + 0.9 * abs(Math.sin(x * 1.7)) - z, y - ry * 0.42, min(y - ry * 0.1, cara * rx - abs(x)) * 0.8) * 0.85;
  });

  const cortes = {
    rapado: () => [],
    corona: () => [pelo((x, y, z) => max(craneo(x, y, z, 0.7), y - ry * 0.25, (-0.5 - w(z)) * rz, (w(z) - 0.22) * rz) * 0.9)],
    degradado: () => [
      // Lados muy cortos, que clarean hacia abajo, y algo más de largo arriba
      { ...casquete(0.4, (k) => 0.52 + 0.1 * k * k - 1.6 * max(0, abs(k) - 0.8), 0.45, -0.5), color: (x, y, z) => (w(z) < 0.12 ? SOMBRA_PELO : null) },
      pelo((x, y, z) => max(craneo(x, y, z, 1.1 + 0.3 * u(x)), (0.56 + 0.16 * u(x) ** 2 - w(z)) * rz) * 0.8),
    ],
    flequillo: () => [
      casquete(1.05, (k) => 0.3 + 0.13 * Math.sin(k * 9 + 1) + 0.12 * k, 0.3, -0.5),
      bola(o.pelo, [1.2, 1.5, z0 + rz + 0.5], [3.6, 3.4, 1.5], { tono }),
    ],
    media: () => [casquete(1.2, (k) => 0.24 + 0.1 * abs(Math.sin(k * 7)) - 0.2 * k * k, 0.1), melena(z0 - rz - 3.4, { vuelo: 0.05, cara: 0.76 })],
    melenita: () => [casquete(1.5, (k) => 0.36 + 0.3 * k - 0.24 * k * k, 0.1), melena(z0 - rz - 0.6, { g: 1.8, vuelo: -0.04, cara: 0.76 })],
    larga: () => [casquete(1.1, (k) => 0.66 - 0.75 * (k + 0.15) ** 2, 0.1), melena(z0 - rz - 8.5, { g: 1.2, vuelo: 0.02, cara: 0.78 })],
    ondas: () => [
      casquete(1.2, (k) => 0.28 + 0.1 * abs(Math.sin(k * 6 + 1)) - 0.15 * k * k, 0.1), melena(z0 - rz - 2.4, { g: 1.5, vuelo: 0.08, onda: 0.05, cara: 0.78 }),
      ...[-1, 1].map((i) => bola(o.lazo, [i * 2.1, -0.5, z0 + rz + 1.9], [2, 1.1, 1.5])), bola(o.lazo, [0, 0.2, z0 + rz + 1.7], 0.9),
    ],
  };
  const SOMBRA_PELO = o.pelo.map((_, i) => o.pelo[Math.min(5, i + 1)]);

  /** Barbas: capa sobre la mandíbula. `linea(u)` es hasta dónde sube por cada lado. */
  const barbas = {
    corta: { g: 0.55, linea: (k) => -0.36 + 0.5 * max(0, abs(k) - 0.5), largo: 0 },
    cerrada: { g: 0.85, linea: (k) => -0.32 + 0.75 * max(0, abs(k) - 0.55), largo: 0.3 },
    perilla: { g: 0.8, linea: (k) => -0.34 + 0.35 * max(0, abs(k) - 0.55), largo: 0.6 },
  };
  const b = barbas[o.barba];
  const barba = b ? [{ m: o.pelo, tono: (x, y, z) => (ruido(Math.round(x * 1.6), Math.round(z * 1.2), 23) - 0.5) * 0.22,
    d: (x, y, z) => max(craneo(x, y, z + (w(z) < -0.5 ? b.largo : 0), b.g), (w(z) - b.linea(u(x))) * rz * 0.8, -ry * 0.05 - y) }] : [];

  return [
    { m: PIEL, d: (x, y, z) => craneo(x, y, z), tono: (x, y, z) => (y > 0 ? 0.08 : 0) + (o.corte === 'rapado' && w(z) > 0.15 && w(z) < 0.62 && y < ry * 0.3 ? -0.07 : 0) },
    ...[-1, 1].map((i) => bola(PIEL, [i * (rx + 0.1), -0.6, z0 - 1], [1, 1.2, 1.5], { tono: () => -0.06 })),
    bola(PIEL, [0, ry + 0.2, z0 - rz * 0.22], [0.95, 0.9, 0.8], { fino: true, tono: () => 0.1 }),
    ...cortes[o.corte](), ...barba,
  ];
}
