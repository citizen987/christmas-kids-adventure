/**
 * Volumen en pixel art. Toda la luz viene de arriba a la izquierda: tapas claras, frentes
 * medios y lados derechos oscuros. Cada material es una rampa de seis tonos, de sombra a brillo.
 */
import { Lienzo, ruido } from './lienzo.mjs';

const leer = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const escribir = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const mezcla = (a, b, t) => { const [p, q] = [leer(a), leer(b)]; return escribir(p.map((v, i) => v + (q[i] - v) * t)); };

/** Las sombras tiran a violeta y los brillos a amarillo: oscurecer sin más queda sucio. */
export const rampa = (base, sombra = '#2a1638', brillo = '#fff0bd') =>
  [0.62, 0.4, 0.19].map((t) => mezcla(base, sombra, t)).concat(base, mezcla(base, brillo, 0.24), mezcla(base, brillo, 0.52));

export const M = {
  madera: rampa('#a9673a'), oscura: rampa('#7d4729'), clara: rampa('#c98f56'), pino: rampa('#b87b48'),
  rojo: rampa('#c43a40'), cuero: rampa('#a64a3a'), verde: rampa('#37894f'), azul: rampa('#4a78b8'), morado: rampa('#80539a'),
  oro: rampa('#e2a638'), naranja: rampa('#cf6d3c'), rosa: rampa('#dc88a0'), mostaza: rampa('#d3a04a'),
  blanco: rampa('#e9e6ea', '#5a6a9c', '#ffffff'), crema: rampa('#eadbbd', '#6b4a5a', '#ffffff'),
  nieve: rampa('#e4edf8', '#6d8fc4', '#ffffff'), metal: rampa('#a9b0c0', '#2c2c48', '#ffffff'), hierro: rampa('#50536b', '#16122a', '#b9c2dc'),
  piedra: rampa('#9d9896', '#38304c', '#f6eedd'), ladrillo: rampa('#ab5140'), carton: rampa('#cc9f66'),
  hoja: rampa('#2f8049', '#10243c', '#b5e070'), agua: rampa('#86cbe4', '#2f5f9a', '#ffffff'), carbon: rampa('#3d3a4c', '#120d1c', '#9c9cb8'),
};

const TRAMA = [[0, 0.5], [0.75, 0.25]];
/** Color de la rampa para una luz de 0 a 1, con una trama mínima entre tonos. */
export const tono = (r, v, x = 0, y = 0, trama = 0.45) =>
  r[Math.max(0, Math.min(5, Math.floor(v * 5 + 0.5 + (TRAMA[y & 1][x & 1] - 0.375) * trama)))];

const LUZ = [-0.5, -0.58, 0.64];
const brillo = (nx, ny) => 0.12 + 0.8 * Math.max(0, nx * LUZ[0] + ny * LUZ[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LUZ[2]);

/** Forma redonda: fruta, cojín, copa de un seto. */
export const esfera = (c, cx, cy, rx, ry, r, extra = 0) => {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    if (nx * nx + ny * ny <= 1) c.px(x, y, tono(r, brillo(nx * 0.95, ny * 0.95) + extra, x, y));
  }
  return c;
};

/** Bloque blando de esquinas redondas: colchones, cojines, nieve acumulada. `canto` es el bisel. */
export const cojin = (c, x, y, w, h, r, m, canto = 4, extra = 0.1) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0);
    const dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
    if (dx * dx + dy * dy > r * r) continue;
    const eje = (p, n) => (p < canto ? -(1 - p / canto) : p > n - 1 - canto ? 1 - (n - 1 - p) / canto : 0) * 0.75;
    c.px(x + i, y + j, tono(m, brillo(eje(i, w), eje(j, h)) + extra, x + i, y + j));
  }
  return c;
};

/** Tapa vista desde arriba, con veta y borde delantero iluminado. */
export const tapa = (c, x, y, w, h, m, r = 1) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0);
    const dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
    if (dx * dx + dy * dy > r * r) continue;
    const veta = ruido(Math.floor((x + i) / 7), y + j, 41) > 0.72 ? -0.17 : 0;
    const v = 0.88 - 0.22 * (i / w) - 0.06 * (j / h) + veta;
    c.px(x + i, y + j, j === h - 1 || i === 0 ? m[5] : tono(m, v, x + i, y + j, 0.2));
  }
  return c;
};

/** Frente vertical: se oscurece hacia abajo y hacia la derecha. */
export const frente = (c, x, y, w, h, m) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let v = 0.62 - 0.2 * (j / h);
    if (j === 0) v = 0.2;
    else if (i === 0) v = 0.75;
    else if (i >= w - 2) v = 0.26;
    if (j === h - 1) v = 0.1;
    c.px(x + i, y + j, tono(m, v, x + i, y + j, 0.3));
  }
  return c;
};

/** Mueble de madera: tapa de `fondo` píxeles y frente de `alto`. La tapa vuela un píxel. */
export const mueble = (c, x, y, w, fondo, alto, m) => frente(c, x + 1, y + fondo, w - 2, alto, m) && tapa(c, x, y, w, fondo, m);

/** Puerta o cajón en relieve, con tirador. `dx` coloca el tirador. */
export const cajon = (c, x, y, w, h, m, dx = Math.floor(w / 2) - 1, dy = Math.floor(h / 2) - 1) => {
  c.rect(x, y, w, h, m[3]).rect(x, y, w, 1, m[5]).rect(x, y, 1, h, m[4]).rect(x, y + h - 1, w, 1, m[1]).rect(x + w - 1, y, 1, h, m[1]);
  if (w > 7 && h > 7) c.rect(x + 2, y + 2, w - 4, h - 4, m[2]).rect(x + 2, y + 2, w - 4, 1, m[1]).rect(x + 2, y + h - 3, w - 4, 1, m[4]);
  if (dx !== null) c.rect(x + dx, y + dy, 2, 2, M.oro[4]).px(x + dx + 1, y + dy + 1, M.oro[1]);
  return c;
};

/** Columna, pata o jarrón: luz por la izquierda. */
export const cilindro = (c, x, y, w, h, m) => {
  for (let i = 0; i < w; i++) {
    const n = w === 1 ? 0 : (i / (w - 1)) * 2 - 1;
    for (let j = 0; j < h; j++) c.px(x + i, y + j, tono(m, 0.78 - 0.3 * Math.abs(n + 0.35) - 0.28 * n, x + i, y + j, 0.3));
  }
  return c;
};

/** Contorno teñido: cada borde toma el color de al lado, muy oscuro. Pesa menos que el negro. */
export const contorno = (c) => {
  const borde = [];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (c.alpha(x, y)) continue;
    for (const [i, j] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (c.alpha(x + i, y + j)) {
      const o = ((y + j) * c.w + x + i) * 4;
      borde.push([x, y, escribir([...c.data.subarray(o, o + 3)])]);
      break;
    }
  }
  for (const [x, y, k] of borde) c.px(x, y, mezcla(k, '#21112b', 0.74));
  return c;
};

export const dibujo = (w, h, pinta, borde = true) => {
  const c = new Lienzo(w, h);
  pinta(c);
  return borde ? contorno(c) : c;
};

/** Luz y sombra sobre un dibujo ya hecho a colores planos, dentro de la celda `[x, y, w, h]`. */
export const iluminar = (c, [x0, y0, w, h], linea) => {
  const dentro = (x, y) => x >= x0 && y >= y0 && x < x0 + w && y < y0 + h && c.alpha(x, y) > 0;
  const color = (x, y) => { const o = (y * c.w + x) * 4; return escribir([...c.data.subarray(o, o + 3)]); };
  // Solo cuenta la silueta: los ojos y la boca también son de color `linea`, pero no dan sombra.
  const silueta = (x, y) => !dentro(x, y) || (color(x, y) === linea && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !dentro(x + i, y + j)));
  const cambios = [];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if (!dentro(x, y)) continue;
    const k = color(x, y);
    if (k === linea) continue;
    const fuera = (i, j) => silueta(x + i, y + j);
    if (fuera(1, 0) || fuera(0, 1)) cambios.push([x, y, mezcla(k, '#2a1638', 0.26)]);
    else if (fuera(2, 0)) cambios.push([x, y, mezcla(k, '#2a1638', 0.12)]);
    else if (fuera(0, -1) || fuera(-1, 0)) cambios.push([x, y, mezcla(k, '#fff0bd', 0.24)]);
  }
  for (const [x, y, k] of cambios) c.px(x, y, k);
};
