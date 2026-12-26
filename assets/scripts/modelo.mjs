/**
 * Muebles modelados en volumen y vistos con una sola cámara: la perspectiva sale exacta desde
 * cualquier lado y se pueden girar los grados que haga falta.
 *
 * Medidas en píxeles: `x` a la derecha, `y` hacia quien mira, `z` hacia arriba. Una pieza es
 * `{ d, m, tono?, color?, fino? }`: distancia a su superficie, material y, si hace falta, retoque de la luz
 * (costuras, botones), otro material según el punto (franjas) o `fino`, si no debe dar sombra.
 */
import { Lienzo, ruido } from './lienzo.mjs';
import { M, contorno, tono } from './volumen.mjs';

/** Cámara de los muebles: grados de altura, píxeles por unidad y de dónde viene la luz. */
const CAMARA = { altura: 43, escala: 1, luz: [-0.5, 0.36, 0.79] };
const LEJOS = 120;

const { hypot, max, min, abs } = Math;

/** Bloque de esquinas redondas. `x, y` es su centro; `z`, su base. */
export const bloque = (m, [x, y, z], [w, f, h], r = 1.5, extra = {}) => ({
  m, ...extra,
  d: (a, b, c) => {
    const i = abs(a - x) - w / 2 + r;
    const j = abs(b - y) - f / 2 + r;
    const k = abs(c - z - h / 2) - h / 2 + r;
    return hypot(max(i, 0), max(j, 0), max(k, 0)) + min(max(i, j, k), 0) - r;
  },
});

/** Barra redonda de un punto a otro: patas, travesaños, brazos enrollados. */
export const barra = (m, [x, y, z], [u, v, w], r, extra = {}) => {
  const [i, j, k] = [u - x, v - y, w - z];
  const largo = i * i + j * j + k * k;
  return { m, ...extra, d: (a, b, c) => {
    const t = max(0, min(1, ((a - x) * i + (b - y) * j + (c - z) * k) / largo));
    return hypot(a - x - i * t, b - y - j * t, c - z - k * t) - r;
  } };
};

/** Cojín mullido: de elipsoide (`forma` 2) a casi cuadrado (4 o más). */
export const mullido = (m, [x, y, z], [w, f, h], forma = 3.4, extra = {}) => ({
  m, ...extra,
  d: (a, b, c) => {
    const n = (abs((a - x) / w) ** forma + abs((b - y) / f) ** forma + abs((c - z) / h) ** forma) ** (1 / forma);
    return (n - 1) * min(w, f, h) * 0.7;
  },
});

export const bola = (m, sitio, r, extra = {}) => mullido(m, sitio, typeof r === 'number' ? [r, r, r] : r, 2, extra);

/** Pieza torneada: `radio` es un número o una función de la altura (0 abajo, 1 arriba). `achata` la hace ovalada. */
export const torno = (m, [x, y, z], h, radio, extra = {}, achata = 1) => {
  const r = typeof radio === 'function' ? radio : () => radio;
  return { m, ...extra, d: (a, b, c) => {
    const i = hypot(a - x, (b - y) / achata) - r(max(0, min(1, (c - z) / h)));
    const j = abs(c - z - h / 2) - h / 2;
    return (min(max(i, j), 0) + hypot(max(i, 0), max(j, 0))) * 0.72;
  } };
};

/** Vacía `hueco` dentro de `pieza`. El interior se ve del material `dentro`. */
export const vaciar = (pieza, hueco, dentro = pieza.m) => ({
  ...pieza,
  d: (a, b, c) => max(pieza.d(a, b, c), -hueco.d(a, b, c)),
  color: (a, b, c) => (-hueco.d(a, b, c) > pieza.d(a, b, c) - 0.06 ? dentro : pieza.color?.(a, b, c)),
});

/** Veta de la madera, para `tono`. */
export const veta = (x, y, z) => (ruido(Math.floor(x / 8), Math.round(y * 0.7 + z * 0.7), 41) > 0.76 ? -0.13 : 0);

/** Puerta o frente de cajón en relieve, con moldura y tirador. `x, y, z` es el centro de su base. */
export const puerta = (m, [x, y, z], [w, h], tirador = [0, h / 2]) => [
  bloque(m, [x, y, z], [w, 1.8, h], 0.5, { tono: (a, _, c) => {
    const borde = min(w / 2 - abs(a - x), h / 2 - abs(c - z - h / 2));
    return w > 7 && h > 7 && borde > 1.7 && borde < 2.8 ? -0.2 : 0.06;
  } }),
  ...(tirador ? [bola(M.oro, [x + tirador[0], y + 1.4, z + tirador[1]], 1.15, { fino: true })] : []),
];

const mover = (pieza, f) => {
  const movida = { ...pieza };
  for (const k of ['d', 'tono', 'color']) if (pieza[k]) movida[k] = (a, b, c) => pieza[k](...f(a, b, c));
  return movida;
};

/** Gira en el suelo, en grados: 0 mira a la cámara, 90 a la derecha, 180 de espaldas. */
export const girar = (piezas, grados) => {
  const [s, c] = [Math.sin((grados * Math.PI) / 180), Math.cos((grados * Math.PI) / 180)];
  return piezas.map((p) => mover(p, (x, y, z) => [x * c - y * s, x * s + y * c, z]));
};

/** Inclina hacia atrás desde la altura `z0` en `y0`: respaldos. */
export const reclinar = (piezas, grados, y0, z0) => {
  const [s, c] = [Math.sin((grados * Math.PI) / 180), Math.cos((grados * Math.PI) / 180)];
  return piezas.map((p) => mover(p, (x, y, z) => [x, y0 + (y - y0) * c + (z - z0) * s, z0 - (y - y0) * s + (z - z0) * c]));
};

/** Echa el cuerpo hacia delante desde la altura `z0`: cada píxel de alto adelanta `k`. */
export const inclinar = (piezas, k, z0) => piezas.map((p) => mover(p, (x, y, z) => [x, y - k * max(0, z - z0), z]));

/** Pinta el modelo en `lienzo`, con el centro de su base en `cx, cy`. `camara` cambia lo que haga falta de `CAMARA`. */
export function pintar(lienzo, piezas, cx, cy, camara = {}) {
  const { altura, escala, luz: LUZ } = { ...CAMARA, ...camara };
  const [S, C] = [Math.sin((altura * Math.PI) / 180), Math.cos((altura * Math.PI) / 180)];
  const { w, h } = lienzo;
  const cerca = (x, y, z) => {
    let mejor = null;
    let d = Infinity;
    for (const p of piezas) { const e = p.d(x, y, z); if (e < d) { d = e; mejor = p; } }
    return [d, mejor];
  };
  const dist = (x, y, z) => { let d = Infinity; for (const p of piezas) d = min(d, p.d(x, y, z)); return d; };
  // Los tiradores y otros detalles `fino` no dan sombra: mancharían lo que tienen al lado.
  const masa = piezas.filter((p) => !p.fino);
  const lejos = (x, y, z) => { let d = Infinity; for (const p of masa) d = min(d, p.d(x, y, z)); return d; };
  const vistos = Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = (j + 0.5 - cy) / escala;
    const x = (i + 0.5 - cx) / escala;
    let t = 0;
    for (let n = 0; n < 160 && t < LEJOS * 2; n++) {
      const [y, z] = [s * S + (LEJOS - t) * C, -s * C + (LEJOS - t) * S];
      const [d, p] = cerca(x, y, z);
      if (d < 0.04) { if (z > -0.6) vistos[j * w + i] = { t, p, x, y, z }; break; }
      t += d * 0.8;
    }
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = vistos[j * w + i];
    if (!v) continue;
    const { x, y, z, p } = v;
    const e = 0.35;
    const n = [dist(x + e, y, z) - dist(x - e, y, z), dist(x, y + e, z) - dist(x, y - e, z), dist(x, y, z + e) - dist(x, y, z - e)];
    const l = hypot(...n) || 1;
    // Rincones: cuanto más cerca queda otra superficie, menos luz llega.
    let rincon = 0;
    for (const k of [1.5, 3.5, 6]) rincon += max(0, k - lejos(x + (n[0] / l) * k, y + (n[1] / l) * k, z + (n[2] / l) * k)) / k;
    let sol = 1;
    for (let k = 1.6; k < 26; k += 1.2) sol = min(sol, max(0, lejos(x + LUZ[0] * k, y + LUZ[1] * k, z + LUZ[2] * k) * 5 / k + 0.15));
    const directa = max(0, (n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]) / l);
    let luz = 0.2 + 0.68 * directa * (0.45 + 0.55 * min(1, sol)) - rincon * 0.09 + (p.tono?.(x, y, z) ?? 0);
    // Línea fina donde una pieza queda por detrás de otra.
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const o = i + a >= 0 && i + a < w && vistos[(j + b) * w + i + a];
      if (o && v.t - o.t > 2.6) { luz -= 0.26; break; }
    }
    lienzo.px(i, j, tono(p.color?.(x, y, z) ?? p.m, max(0, min(1, luz)), i, j, 0));
  }
  return lienzo;
}

/** Hace rodar un grupo de piezas hacia un lado, como una rueda con el eje a la altura `alto`. */
export const rodar = (piezas, grados, alto) => {
  const [s, c] = [Math.sin((grados * Math.PI) / 180), Math.cos((grados * Math.PI) / 180)];
  return piezas.map((p) => mover(p, (x, y, z) => [x * c - (z - alto) * s, y, x * s + (z - alto) * c + alto]));
};

/** Mueve un grupo de piezas. */
export const llevar = (piezas, [i, j, k]) => piezas.map((p) => mover(p, (x, y, z) => [x - i, y - j, z - k]));

/** Dibujo de un modelo, con su contorno. La base se centra a `pie` píxeles del borde inferior. `encima` pinta detalles planos. */
export const retrato = (w, h, piezas, pie, encima = null) => {
  const c = pintar(new Lienzo(w, h), piezas, w / 2, h - pie);
  encima?.(c);
  return contorno(c);
};
