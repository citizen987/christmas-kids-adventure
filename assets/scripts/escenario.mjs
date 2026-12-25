/** Fondo del escenario, pintado píxel a píxel a partir de `data/mapa.json`. */
import { readFileSync } from 'node:fs';
import { Lienzo, ruido, manchas } from './lienzo.mjs';
import { P } from './paleta.mjs';

const mapa = JSON.parse(readFileSync(new URL('../../data/mapa.json', import.meta.url), 'utf8'));
const { w: W, h: H } = mapa.size;
const CARA = mapa.wallFace;

/** Como una elipse, pero más cuadrada: así son los bordes de losas de la piscina y la fuente. */
const enLosas = ([cx, cy, rx, ry], x, y, crece = 0) => Math.abs((x - cx) / (rx + crece)) ** 3 + Math.abs((y - cy) / (ry + crece)) ** 3 <= 1;
const enRedondeado = ([a, b, w, h], x, y, margen, r) => {
  const dx = Math.max(a + margen + r - x, x - (a + w - margen - r), 0);
  const dy = Math.max(b + margen + r - y, y - (b + h - margen - r), 0);
  return dx * dx + dy * dy <= r * r;
};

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
/** Baldosas con junta; cada una varía un poco de tono. */
const cuadros = (a, b, junta, t) => (x, y) => {
  if (x % t === 0 || y % t === 0) return junta;
  return ruido(Math.floor(x / t), Math.floor(y / t), 11) > 0.45 ? a : b;
};

const suelos = {
  parque: madera('#b9834f', '#b07a48', '#96643a'),
  moqueta: (x, y) => (ruido(x, y, 5) > 0.88 ? '#8d6aa6' : manchas(x, y, 14, 6) > 0.6 ? '#76548f' : '#704e88'),
  baldosa: cuadros('#efe3c8', '#e8dabb', '#d2c09b', 13),
  azulejo: cuadros('#cfe7ef', '#bcdce8', '#9cc6d8', 10),
  escalones: (x, y) => (y % 8 === 7 ? '#7d7a80' : y % 8 === 0 ? '#c9c6c4' : ruido(Math.floor(x / 11 + Math.floor(y / 8) * 0.5), Math.floor(y / 8), 21) > 0.5 ? '#a9a5a5' : '#9d999b'),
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
    for (let t = 0; t < 1; t += 0.02) {
      out.push([0, 1].map((k) => 0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t
        + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t
        + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3)));
    }
  }
  return out;
});
const lejos = 99;
const distanciaCamino = new Float32Array(W * H).fill(lejos);
for (const [a, b] of puntosCamino) {
  const r = mapa.path.width / 2 + 6;
  for (let y = Math.max(0, Math.floor(b - r)); y < Math.min(H, b + r); y++) {
    for (let x = Math.max(0, Math.floor(a - r)); x < Math.min(W, a + r); x++) {
      const d = Math.hypot(a - x, b - y);
      if (d < distanciaCamino[y * W + x]) distanciaCamino[y * W + x] = d;
    }
  }
}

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
  return { hueco: d2 - d1, tono };
};

/** Troncos horizontales, como los de una cabaña. */
const tronco = (x, y) => {
  const fila = y % 7;
  if (fila === 6 || (x + Math.floor(ruido(Math.floor(y / 7), 1, 22) * 60)) % 61 === 0) return '#4f2d1d';
  return fila === 0 ? '#a56a42' : ruido(Math.floor(x / 6), y, 23) > 0.86 ? '#7a472c' : '#8b5534';
};
/** Interior: papel pintado arriba y friso de madera abajo. */
const interior = (papel, raya) => ({
  remate: '#6b3f28', borde: '#a0663f',
  cara: (x, y) => {
    if (y < 2) return '#8a5535';
    if (y < CARA - 10) return raya(x, y) ? raya(x, y) : papel;
    if (y === CARA - 10) return '#b87a4a';
    if (y === CARA - 1) return '#5b3521';
    return x % 8 === 0 ? '#74452b' : '#8f5835';
  },
});
const alicatado = (a, b, junta) => ({
  remate: '#6b3f28', borde: '#a0663f',
  cara: (x, y) => (y < 2 ? '#8a5535' : y === CARA - 1 ? junta : y === 9 ? b : x % 7 === 0 || (y - 2) % 7 === 0 ? junta : a),
});
const muros = {
  casa: interior('#ecd9b0', (x) => (x % 14 < 2 ? '#f3e4c2' : null)),
  infantil: interior('#cfe3ea', (x, y) => ((x % 16 === 4 && y % 8 === 5) || (x % 16 === 12 && y % 8 === 1) ? '#f4c04a' : null)),
  verde: interior('#4f7d5c', (x) => (x % 10 < 2 ? '#5b8b68' : null)),
  azulejo: alicatado('#dcf0f5', '#4a78b8', '#a9cfde'),
  azulejo_crema: alicatado('#f3e8cf', '#c8323c', '#d8c6a0'),
  tronco: { remate: P.blanco, borde: '#ffffff', cara: (x, y) => (y < 3 + 2.5 * manchas(x, 0, 6, 13) ? P.blanco : tronco(x, y)) },
};

/** Hielo: placas grandes de tonos distintos con grietas claras. */
const hielo = (x, y) => {
  const l = losa(x + manchas(x, y, 14, 25) * 12, y + manchas(x, y, 14, 26) * 12, 62, 27);
  if (l.hueco < 1.3) return P.blanco;
  if (l.hueco < 3) return P.hieloC;
  const m = manchas(x + y * 0.8, y - x * 0.4, 26, 19);
  return m > 0.76 ? P.hieloC : l.tono > 0.6 ? '#a5dbec' : l.tono > 0.3 ? '#93cfe4' : '#82c3dc';
};

export function escenario() {
  const c = new Lienzo(W, H);

  // Suelo: nieve, camino, piscina e interiores
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let color = nieve(x, y);
      // Camino: adoquines sueltos con nieve entre medias
      const d = distanciaCamino[y * W + x] + (manchas(x, y, 12, 15) - 0.5) * 9;
      const ancho = mapa.path.width / 2;
      if (d < ancho) {
        const l = losa(x, y * 1.25, 11, 16);
        color = l.hueco < 2.2 ? '#c9d0da' : l.hueco < 3.2 ? '#8f8880' : l.tono > 0.66 ? '#bdb2a4' : l.tono > 0.33 ? '#aca094' : '#a0a0a2';
      } else if (d < ancho + 2.5) color = P.nieveO;
      // Losas alrededor de la piscina y la fuente
      const orilla = (manchas(x, y, 16, 17) - 0.5) * 16;
      if (mapa.decks.some((k) => enLosas(k, x, y, orilla + 3))) color = P.nieveO;
      if (mapa.decks.some((k) => enLosas(k, x, y, orilla))) {
        const l = losa(x, y, 19, 18);
        color = l.hueco < 1.5 ? '#8d8b8c' : l.tono > 0.7 ? '#c4beb2' : l.tono > 0.35 ? '#b5afa5' : '#a8a5a1';
        if (manchas(x, y, 26, 24) > 0.8) color = P.nieve;
      }
      if (enRedondeado(mapa.pool, x, y, -2, 10)) color = '#6f7480';
      if (enRedondeado(mapa.pool, x, y, 0, 9)) color = (x + y) % 9 === 0 ? P.gris : '#dfe3e8';
      if (enRedondeado(mapa.pool, x, y, 8, 5)) color = '#4f93b0';
      if (enRedondeado(mapa.pool, x, y - 5, 9, 5)) color = hielo(x, y);
      for (const s of mapa.floors) if (s.shapes.some((f) => dentro(f, x, y))) color = null;
      if (color) c.px(x, y, color);
    }
  }
  // Rayas de patines
  const [pa, pb] = mapa.pool;
  for (const [cx, cy, r, a, b] of [[70, 90, 36, 0.4, 2.6], [140, 150, 44, 3.4, 5.4], [90, 190, 30, 0.2, 2.2], [150, 70, 26, 3.6, 5.6]]) {
    for (let t = a; t < b; t += 0.012) c.px(pa + cx + Math.cos(t) * r, pb + cy + Math.sin(t) * r * 0.6, P.hieloC);
  }
  const dentroCasa = new Uint8Array(W * H);
  for (const s of mapa.floors) {
    for (const [, a, b, w, h] of s.shapes) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) {
      c.px(x, y, suelos[s.type](x, y));
      dentroCasa[y * W + x] = 1;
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
      c.px(x, y0 + j, esBorde && s !== 'tronco' ? '#a0663f' : muros[s].cara(x, j));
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
    if (cerca) oscurecer(c, x, y, dentroCasa[y * W + x] ? 0.82 : 0.9);
  }
  vallas(c);
  return c;
}

function oscurecer(c, x, y, k) {
  const i = (y * c.w + x) * 4;
  for (let j = 0; j < 3; j++) c.data[i + j] = Math.round(c.data[i + j] * (j === 2 ? k + 0.06 : k));
}

/** Verja de hierro entre pilares de piedra con nieve encima. */
function vallas(c) {
  const pilar = (x, y, alto) => {
    const v = new Lienzo(18, alto + 8);
    v.rect(3, 6, 12, alto, '#8d8b8c');
    for (let j = 0; j < alto; j++) for (let i = 0; i < 12; i++) {
      const fila = Math.floor(j / 5);
      if (j % 5 === 4 || (i + (fila % 2) * 3) % 6 === 5) v.px(3 + i, 6 + j, '#6c6a70');
      else if (ruido(Math.floor((i + (fila % 2) * 3) / 6) + x, fila + y, 28) > 0.6) v.px(3 + i, 6 + j, '#a5a2a0');
    }
    v.suave(1, 1, 16, 7, 3, P.blanco).rect(3, 7, 12, 1, P.nieveO).outline(P.linea);
    pegar(c, v, x - 9, y - alto - 8);
  };
  const hierro = '#4a4d63';
  const [arriba, izquierda, derecha, abajo] = mapa.fences;
  for (const [a, b, w, h] of [izquierda, derecha]) {
    for (let y = b + 30; y < b + h; y++) c.px(a + 3, y, P.linea).px(a + 4, y, hierro).px(a + 5, y, '#7b7f99').px(a + 6, y, P.linea);
    for (let y = b + 60; y < b + h - 30; y += 74) pilar(a + 5, y, 22);
  }
  for (const [a, b, w, h] of [arriba, abajo]) {
    const base = b + h;
    c.rect(a, base - 6, w, 5, '#8d8b8c').rect(a, base - 6, w, 2, P.blanco).rect(a, base - 1, w, 1, P.linea);
    c.rect(a, base - 24, w, 2, hierro).rect(a, base - 11, w, 2, hierro);
    for (let x = a + 4; x < a + w; x += 6) c.rect(x, base - 28, 2, 22, hierro).px(x, base - 29, '#7b7f99').px(x, base - 23, P.blanco);
    for (let x = a + 5; x <= a + w; x += 922 / 9) pilar(Math.round(x), base, h - 6);
  }
}

function pegar(c, v, x, y) {
  for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) {
    const X = x + i;
    const Y = y + j;
    if (v.alpha(i, j) && X >= 0 && Y >= 0 && X < W && Y < H) c.data.set(v.data.subarray((j * v.w + i) * 4, (j * v.w + i) * 4 + 4), (Y * W + X) * 4);
  }
}
