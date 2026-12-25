/** Fondo del escenario, pintado píxel a píxel a partir de `data/mapa.json`. */
import { readFileSync } from 'node:fs';
import { Lienzo, ruido, manchas } from './lienzo.mjs';
import { P } from './paleta.mjs';

const mapa = JSON.parse(readFileSync(new URL('../../data/mapa.json', import.meta.url), 'utf8'));
const { w: W, h: H } = mapa.size;
const CARA = mapa.wallFace;

const dentro = ([tipo, a, b, c, d], x, y, crece = 0) =>
  tipo === 'rect' ? x >= a - crece && y >= b - crece && x < a + c + crece && y < b + d + crece
    : ((x - a) / (c + crece)) ** 2 + ((y - b) / (d + crece)) ** 2 <= 1;

/** Tablas largas de largo desigual. */
const madera = (claro, medio, junta) => (x, y) => {
  const fila = Math.floor(y / 7);
  const largo = 38 + Math.floor(ruido(fila, 1) * 26);
  const desde = x + Math.floor(ruido(fila, 2) * largo);
  if (y % 7 === 6 || desde % largo === 0) return junta;
  const veta = ruido(Math.floor(desde / 9), y, 3) > 0.9;
  return veta ? junta : ruido(Math.floor(desde / largo), fila, 4) > 0.5 ? claro : medio;
};
/** Baldosas en rombo, con poco contraste. */
const rombos = (a, b, junta, t) => (x, y) => {
  const u = x + y * 1.4;
  const v = x - y * 1.4 + 2000;
  if (u % t < 1 || v % t < 1) return junta;
  return (Math.floor(u / t) + Math.floor(v / t)) % 2 ? a : b;
};

const suelos = {
  parque: madera('#d8a570', '#d29d68', '#c08a57'),
  parque_oscuro: madera('#c08a5c', '#b88153', '#a06c42'),
  moqueta: (x, y) => (ruido(x, y, 5) > 0.88 ? '#c4646d' : manchas(x, y, 14, 6) > 0.6 ? '#b34a55' : '#ad4650'),
  baldosa: rombos('#eef1ea', '#cfe3d6', '#b9d2c4', 18),
  azulejo: rombos('#dceff5', '#c6e2ec', '#a9cfde', 11),
  tablones: (x, y) => {
    const tabla = Math.floor(x / 9);
    if (x % 9 === 8 || (y + Math.floor(ruido(tabla, 1) * 50)) % 47 === 0) return '#75523c';
    return ruido(x, Math.floor(y / 5), 7) > 0.92 ? '#86624a' : ruido(tabla, 2) > 0.5 ? '#9b7355' : '#94694c';
  },
};

const nieve = (x, y) => {
  if (ruido(x, y, 8) > 0.996) return P.blanco;
  const m = manchas(x, y * 1.6, 34, 9);
  return m > 0.72 ? '#f4f8fd' : m < 0.24 ? '#e7eff8' : P.nieve;
};

/** Distancia de un punto al camino, con el trazado suavizado. */
const puntosCamino = mapa.path.lines.flatMap((linea) => {
  const p = [linea[0], ...linea, linea.at(-1)];
  const out = [];
  for (let i = 1; i < p.length - 2; i++) {
    for (let t = 0; t < 1; t += 0.04) {
      out.push([0, 1].map((k) => 0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t
        + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t
        + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3)));
    }
  }
  return out;
});
const alCamino = (x, y) => Math.min(...puntosCamino.map(([a, b]) => Math.hypot(a - x, b - y)));

/** Losas irregulares: cada píxel pertenece a la piedra más cercana. */
const losa = (x, y, t, semilla) => {
  let d1 = 1e9;
  let d2 = 1e9;
  let tono = 0;
  const cx = Math.floor(x / t);
  const cy = Math.floor(y / t);
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    const d = Math.hypot(x - (i + 0.15 + ruido(i, j, semilla) * 0.7) * t, y - (j + 0.15 + ruido(i, j, semilla + 1) * 0.7) * t);
    if (d < d1) { d2 = d1; d1 = d; tono = ruido(i, j, semilla + 2); } else if (d < d2) d2 = d;
  }
  return { junta: d2 - d1 < 1.5, tono, centro: d1 };
};

const ladrillo = (x, y) => {
  if (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 5) % 10 === 0) return '#8d3e3b';
  return ruido(Math.floor((x + (Math.floor(y / 5) % 2) * 5) / 10), Math.floor(y / 5), 12) > 0.75 ? '#c5675a' : '#b4554a';
};
const muros = {
  casa: {
    remate: '#6d4757', borde: '#8b6172',
    cara: (x, y) => (y < 2 ? P.cremaO : y >= CARA - 6 ? (y === CARA - 6 ? P.maderaC : y === CARA - 1 ? P.maderaO : P.madera) : x % 12 < 2 ? '#f8eed9' : P.crema),
  },
  ladrillo: { remate: P.blanco, borde: '#ffffff', cara: (x, y) => (y < 3 + 2 * manchas(x, 0, 5, 13) ? P.blanco : ladrillo(x, y)) },
  caseta: { remate: P.blanco, borde: '#ffffff', cara: (x, y) => (y < 2 + 2 * manchas(x, 0, 5, 14) ? P.blanco : x % 7 === 0 ? '#633d29' : ruido(Math.floor(x / 7), 1) > 0.5 ? '#8a5a3c' : '#805235') },
};

export function escenario() {
  const c = new Lienzo(W, H);
  const piscina = mapa.rooms.find((r) => r.id === 'piscina').shapes;

  // Suelo: nieve, camino, piscina e interiores
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let color = nieve(x, y);
      const d = alCamino(x, y) + (manchas(x, y, 7, 15) - 0.5) * 5;
      const ancho = mapa.path.width / 2;
      if (d < ancho) {
        const l = losa(x, y, 11, 16);
        color = l.junta ? '#a99f97' : l.tono > 0.8 ? '#dfd6ca' : l.tono > 0.4 ? '#cfc4b8' : '#c3b8ad';
      } else if (d < ancho + 2) color = P.nieveO;
      const orilla = (manchas(x, y, 9, 17) - 0.5) * 2;
      if (piscina.some((s) => dentro(s, x, y, 1 + orilla))) color = P.nieveO;
      if (piscina.some((s) => dentro(s, x, y, orilla))) {
        const l = losa(x, y, 9, 18);
        color = l.junta ? P.grisO : l.tono > 0.6 ? P.blanco : l.tono > 0.3 ? P.grisC : P.gris;
      }
      if (piscina.some((s) => dentro(s, x, y, -8))) color = P.hieloO;
      if (piscina.some((s) => dentro(s, x, y - 2, -9))) {
        const m = manchas(x + y * 0.8, y - x * 0.4, 22, 19);
        color = m > 0.7 ? P.hieloC : m > 0.64 ? '#c9ecf7' : P.hielo;
      }
      for (const s of mapa.floors) if (s.shapes.some((f) => dentro(f, x, y))) color = null;
      if (color) c.px(x, y, color);
    }
  }
  // Rayas de patines
  for (const [cx, cy, r, a, b] of [[84, 512, 26, 0.4, 2.6], [124, 540, 32, 3.4, 5.4], [170, 552, 20, 0.2, 2.2], [66, 532, 18, 3.6, 5.6], [120, 500, 40, 0.6, 1.7]]) {
    for (let t = a; t < b; t += 0.02) c.px(cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.55, P.hieloC);
  }
  const interior = new Uint8Array(W * H);
  for (const s of mapa.floors) {
    for (const [, a, b, w, h] of s.shapes) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) {
      c.px(x, y, suelos[s.type](x, y));
      interior[y * W + x] = 1;
    }
  }

  // Muros: remate con las esquinas redondeadas y cara frontal por debajo
  const estilo = new Array(W * H);
  for (const { style, rect: [a, b, w, h] } of mapa.walls) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) estilo[y * W + x] = style;
  const hay = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? undefined : estilo[y * W + x]);
  const caras = [];
  const remates = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = hay(x, y);
    if (!s) continue;
    if (!hay(x, y + 1)) caras.push([x, y + 1, s]);
    const esquina = [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([i, j]) => !hay(x + i, y) && !hay(x, y + j));
    remates.push([x, y, s, esquina]);
  }
  const pintado = new Uint8Array(W * H);
  for (const [x, y0, s] of caras) {
    for (let j = 0; j < CARA && y0 + j < H && !hay(x, y0 + j); j++) {
      const esBorde = ![x - 1, x + 1].every((i) => hay(i, y0 - 1) || hay(i, y0 + j));
      c.px(x, y0 + j, esBorde && s === 'casa' ? P.madera : muros[s].cara(x, j));
      pintado[(y0 + j) * W + x] = 1;
    }
  }
  for (const [x, y, s, esquina] of remates) {
    const luz = !hay(x, y - 1) || !hay(x - 1, y);
    c.px(x, y, esquina ? P.linea : luz ? muros[s].borde : muros[s].remate);
    pintado[y * W + x] = 1;
  }
  // Contorno del remate y sombra que cae al suelo
  const lleno = (x, y) => x >= 0 && y >= 0 && x < W && y < H && pintado[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (lleno(x, y)) continue;
    if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) { c.px(x, y, P.linea); continue; }
    const cerca = [2, 3, 4].some((d) => lleno(x, y - d)) || [2, 3].some((d) => lleno(x - d, y));
    if (cerca) oscurecer(c, x, y, interior[y * W + x] ? 0.82 : 0.9);
  }
  vallas(c);
  return c;
}

function oscurecer(c, x, y, k) {
  const i = (y * c.w + x) * 4;
  for (let j = 0; j < 3; j++) c.data[i + j] = Math.round(c.data[i + j] * (j === 2 ? k + 0.06 : k));
}

/** Estacas de punta redonda, cada una con su altura, y un travesaño. */
function vallas(c) {
  for (const [a, b, w, h] of mapa.fences) {
    const v = new Lienzo(W, H);
    if (w > h) {
      v.rect(a, b + 4, w, 2, P.madera);
      for (let x = a + 1; x < a + w - 5; x += 8) {
        const alto = Math.floor(ruido(x, b, 20) * 3);
        v.suave(x, b - 4 - alto, 5, h + 2 + alto, 2, ruido(x, 1) > 0.5 ? P.maderaC : '#b87b4a').suave(x, b - 5 - alto, 5, 4, 2, P.blanco);
      }
    } else {
      v.rect(a + 3, b, 2, h, P.madera);
      for (let y = b + 8; y < b + h; y += 14) v.suave(a + 1, y - 12, 5, 13, 2, ruido(a, y) > 0.5 ? P.maderaC : '#b87b4a').suave(a + 1, y - 13, 5, 4, 2, P.blanco);
    }
    v.outline(P.linea);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (v.alpha(x, y)) c.data.set(v.data.subarray((y * W + x) * 4, (y * W + x) * 4 + 4), (y * W + x) * 4);
    }
  }
}
