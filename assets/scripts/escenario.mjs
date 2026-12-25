/** Fondo del escenario, pintado píxel a píxel a partir de `data/mapa.json`. */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { Lienzo, ruido, manchas } from './lienzo.mjs';
import { P } from './paleta.mjs';
import { M, cojin, mezcla, rampa, tono } from './volumen.mjs';

const mapa = JSON.parse(readFileSync(new URL('../../data/mapa.json', import.meta.url), 'utf8'));
const huecos = JSON.parse(readFileSync(new URL('../../data/mobiliario.json', import.meta.url), 'utf8'));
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

/** Tablas anchas con el canto iluminado. Poco contraste: el suelo no compite con los muebles. */
const madera = (m) => (x, y) => {
  const fila = Math.floor(y / 9);
  const largo = 46 + Math.floor(ruido(fila, 1) * 26);
  const desde = x + Math.floor(ruido(fila, 2) * largo);
  if (y % 9 === 8) return m[1];
  if (desde % largo === 0) return m[1];
  if (y % 9 === 0 || desde % largo === 1) return m[4];
  const base = ruido(Math.floor(desde / largo), fila, 4);
  return ruido(Math.floor(desde / 11), y, 3) > 0.9 ? m[2] : base > 0.6 ? mezcla(m[3], m[4], 0.4) : base > 0.25 ? m[3] : mezcla(m[3], m[2], 0.4);
};
/** Baldosas con bisel: canto claro arriba a la izquierda y junta hundida. */
const cuadros = (a, b, t) => (x, y) => {
  if (x % t === 0 || y % t === 0) return a[2];
  const m = (Math.floor(x / t) + Math.floor(y / t)) % 2 ? a : b;
  if (x % t === 1 || y % t === 1) return m[5];
  return x % t === t - 1 || y % t === t - 1 ? mezcla(m[3], m[2], 0.5) : ruido(Math.floor(x / t), Math.floor(y / t), 11) > 0.6 ? m[4] : mezcla(m[3], m[4], 0.5);
};

/** Moqueta: mullida, con un dibujo pequeño que cambia de cuarto en cuarto. */
const moqueta = (base, motivo) => {
  const m = rampa(base);
  const claro = mezcla(m[3], m[4], 0.6);
  const oscuro = mezcla(m[3], m[2], 0.35);
  return (x, y) => {
    if (motivo(((x % 14) + 14) % 14, y % 14, (Math.floor(x / 14) + Math.floor(y / 14)) % 2)) return m[4];
    const n = ruido(x, y, 5);
    return n > 0.84 ? claro : n < 0.16 ? oscuro : m[3];
  };
};
/** Tablas en espiga: distingue el comedor del salón, que comparten espacio. */
const espiga = (m) => (x, y) => {
  const lado = Math.floor(x / 14) % 2;
  const v = y + (lado ? x % 14 : 13 - (x % 14));
  if (x % 14 === 0) return m[1];
  if (v % 8 === 0) return m[1];
  return v % 8 === 1 ? m[4] : ruido(Math.floor(v / 8), Math.floor(x / 14), 6) > 0.5 ? m[3] : mezcla(m[3], m[2], 0.45);
};

const suelos = {
  espiga: espiga(rampa('#96603a')),
  moqueta_ninos: moqueta('#7fa9cc', (i, j, k) => (k ? Math.abs(i - 7) + Math.abs(j - 7) < 2 : i === 7 && j === 7)),
  moqueta_padres: moqueta('#c48f86', (i, j) => (i + j) % 14 === 0 && (i - j + 28) % 14 < 5),
  moqueta_abuelos: moqueta('#84465c', (i, j, k) => k === 1 && Math.abs(i - 7) + Math.abs(j - 7) === 3),
  moqueta_tios: moqueta('#7f9a70', (i) => i === 3 || i === 5),
  moqueta_juegos: moqueta('#48598a', (i, j, k) => k === 1 && ((i === 7 && Math.abs(j - 7) < 3) || (j === 7 && Math.abs(i - 7) < 3))),
  terracota: cuadros(rampa('#c07a55'), rampa('#ad6646'), 13),
  parque: madera(rampa('#b27a48')),
  baldosa: cuadros(rampa('#e6d6b4', '#6b4a5a', '#ffffff'), rampa('#d9c39a', '#6b4a5a', '#ffffff'), 14),
  azulejo: cuadros(rampa('#bcdeea', '#3f5f94', '#ffffff'), rampa('#a4cfe0', '#3f5f94', '#ffffff'), 12),
  escalones: (x, y) => { const j = (y - 516) % 7; return j === 0 ? M.piedra[5] : j < 4 ? M.piedra[ruido(Math.floor(x / 9), y, 21) > 0.7 ? 3 : 4] : j === 4 ? M.piedra[3] : M.piedra[j === 5 ? 1 : 0]; },
  tablones: madera(rampa('#8f6547')),
};

/** Nieve con ondulaciones: cada pendiente se aclara u oscurece según mire a la luz. */
const monte = (x, y) => manchas(x, y * 1.5, 30, 9) + manchas(x, y * 1.5, 13, 10) * 0.3;
const nieve = (x, y) => {
  if (ruido(x, y, 8) > 0.997) return '#ffffff';
  return tono(M.nieve, 0.72 + (monte(x + 2, y + 2) - monte(x - 2, y - 2)) * 1.15, x, y, 0.7);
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

/** Pared: cornisa, papel con la luz cayendo desde arriba a la izquierda, friso en relieve y rodapié. */
const FRISO = 13;
const interior = (papel, raya) => (x, y) => {
  if (y < 4) return M.oscura[[0, 4, 3, 1][y]];
  if (y < 7) return papel[2];
  if (y < CARA - FRISO) return raya(x, y) ?? (y < 9 ? mezcla(papel[2], papel[3], 0.6) : papel[3]);
  const j = y - (CARA - FRISO);
  if (j < 2) return M.madera[j ? 1 : 5];
  if (j >= FRISO - 3) return M.oscura[[4, 2, 0][j - FRISO + 3]];
  const i = x % 12;
  if (i === 0) return M.madera[0];
  if (i === 1) return M.madera[4];
  return j === 3 && i > 2 && i < 11 ? M.madera[1] : j === FRISO - 5 && i > 2 && i < 11 ? M.madera[4] : i === 3 && j > 3 ? M.madera[1] : i === 10 && j > 3 ? M.madera[4] : M.madera[j === 2 ? 2 : 3];
};
const alicatado = (m, cenefa) => (x, y) => {
  if (y < 4) return M.oscura[[0, 4, 3, 1][y]];
  if (y >= CARA - 2) return m[y === CARA - 1 ? 0 : 4];
  if (y > 13 && y < 17) return cenefa[y === 14 ? 5 : y === 16 ? 1 : 3];
  const [i, j] = [(x + (Math.floor(y / 6) % 2) * 5) % 10, y % 6];
  return i === 0 || j === 0 ? m[2] : i === 1 || j === 1 ? m[5] : y < 8 ? m[3] : m[4];
};
/** Fachada: troncos redondos bajo un alero nevado con carámbanos. */
const fachada = (x, y) => {
  const alero = 7 + 2.5 * manchas(x, 0, 7, 13);
  if (y < alero) return tono(M.nieve, 0.95 - y * 0.06, x, y);
  if (ruido(Math.floor(x / 2), 3, 14) > 0.86 && y < alero + 2 + ruido(Math.floor(x / 2), 4, 14) * 6) return M.agua[x % 2 ? 4 : 5];
  if (y < alero + 3) return M.oscura[0];
  const j = (y + 1) % 8;
  const veta = ruido(Math.floor(x / 9), y, 23) > 0.84;
  return M.oscura[[4, 5, 4, 3, 3, 2, 1, 0][j] - (veta && j > 0 && j < 6 ? 1 : 0)];
};
const crema = rampa('#ecd6a6', '#6e3f36', '#ffffff');
const verdes = rampa('#4f7d5c');
const cielo = rampa('#bfdce8', '#4a5f94', '#ffffff');
const muros = {
  casa: interior(crema, (x, y) => (x % 14 < 2 ? crema[4] : x % 14 === 8 && y % 7 === 3 ? crema[2] : null)),
  infantil: interior(cielo, (x, y) => ((x % 16 === 4 && y % 8 === 5) || (x % 16 === 12 && y % 8 === 1) ? M.oro[4] : null)),
  rosa: interior(rampa('#eec4b4', '#6e3f56', '#ffffff'), (x) => (x % 12 < 3 ? '#f6d8cc' : null)),
  lila: interior(rampa('#cdb6d6', '#4a3266', '#ffffff'), (x, y) => ((x % 12 === 3 && y % 8 === 4) || (x % 12 === 9 && y % 8 === 0) ? '#f0e4f6' : null)),
  salvia: interior(rampa('#c3d3ac', '#3f5a50', '#ffffff'), (x) => (x % 10 === 0 ? '#a5ba8d' : null)),
  verde: interior(verdes, (x) => (x % 10 < 2 ? verdes[4] : null)),
  azulejo: alicatado(rampa('#cfe8f1', '#3f5f94', '#ffffff'), M.azul),
  azulejo_crema: alicatado(rampa('#f0e2c2', '#6b4a5a', '#ffffff'), M.rojo),
  tronco: fachada,
};

/** Hielo: placas grandes de tonos distintos con grietas talladas. */
const hielo = (x, y) => {
  const l = losa(x + manchas(x, y, 14, 25) * 12, y + manchas(x, y, 14, 26) * 12, 50, 27);
  if (l.hueco < 1.3) return '#ffffff';
  if (l.hueco < 3) return M.agua[5];
  if (l.hueco < 4.4) return M.agua[2];
  const m = manchas(x + y * 0.8, y - x * 0.4, 22, 19);
  return m > 0.76 ? M.agua[5] : tono(M.agua, 0.42 + l.tono * 0.34, x, y, 0.3);
};

/** Luz de cada piedra: canto claro donde el hueco queda arriba a la izquierda y oscuro al otro lado. */
const piedra = (x, y, t, semilla, junta) => {
  const l = losa(x, y, t, semilla);
  if (l.hueco < junta) return null;
  const luz = losa(x - 1.6, y - 1.6, t, semilla).hueco < junta ? 0.3 : losa(x + 1.6, y + 1.6, t, semilla).hueco < junta ? -0.3 : 0;
  return tono(l.tono > 0.72 ? M.pino.map((k, i) => mezcla(k, M.piedra[i], 0.72)) : M.piedra, 0.5 + luz + (l.tono - 0.5) * 0.3, x, y, 0.3);
};

/** Dibujos sueltos ya guardados: así también cuentan los retoques hechos a mano. */
const leidos = {};
const mueble = (id) => {
  if (!leidos[id]) {
    const { width, height, data } = PNG.sync.read(readFileSync(new URL(`../graficos/mueble/${id}.png`, import.meta.url)));
    leidos[id] = new Lienzo(width, height);
    leidos[id].data.set(data);
  }
  return leidos[id];
};

export function escenario() {
  const c = new Lienzo(W, H);
  const dentroCasa = new Uint8Array(W * H);
  for (const { shapes } of mapa.floors) for (const [, a, b, w, h] of shapes) for (let y = b; y < b + h; y++) dentroCasa.fill(1, y * W + a, y * W + a + w);

  // Lo que está limpio de nieve, un poco hundido respecto a ella
  const limpio = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const orilla = (manchas(x, y, 16, 17) - 0.5) * 14;
    if (distanciaCamino[y * W + x] + (manchas(x, y, 12, 15) - 0.5) * 9 < mapa.path.width / 2) limpio[y * W + x] = 1;
    if (mapa.decks.some((k) => enLosas(k, x, y, orilla)) && manchas(x, y, 24, 24) < 0.8) limpio[y * W + x] = 2;
  }
  const es = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? limpio[y * W + x] : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (dentroCasa[y * W + x]) continue;
    const suelo = es(x, y);
    let color;
    if (!suelo) {
      color = nieve(x, y);
      if (es(x, y + 1) || es(x + 1, y)) color = '#ffffff';
      else if (es(x, y - 1) || es(x - 1, y)) color = M.nieve[2];
      else if (es(x, y - 3) || es(x - 3, y)) color = M.nieve[4];
    } else {
      color = (suelo === 2 ? piedra(x, y, 20, 18, 1.5) : piedra(x, y * 1.2, 12, 16, 2)) ?? (suelo === 2 ? M.piedra[1] : M.nieve[2]);
      // La nieve de los bordes hace sombra sobre la piedra
      if (!es(x, y - 1) || !es(x - 1, y)) color = mezcla(color, '#33305e', 0.5);
      else if (!es(x, y - 3) || !es(x - 3, y)) color = mezcla(color, '#33305e', 0.25);
    }
    const pool = mapa.pool;
    const canto = ([a, b, w, h], margen, r, dy = 0) => enRedondeado([a, b, w, h], x, y - dy, margen, r);
    if (canto(pool, -3, 11, 2)) color = mezcla(color, '#33305e', 0.35);
    if (canto(pool, -2, 10)) color = M.blanco[1];
    if (canto(pool, -1, 10)) color = M.blanco[5];
    if (canto(pool, 0, 9)) color = (x + y) % 11 === 0 ? M.blanco[2] : M.blanco[canto(pool, 2, 8) ? 4 : 5];
    if (canto(pool, 7, 5)) color = M.blanco[1];
    // Pared interior alicatada: es lo que da la profundidad
    if (canto(pool, 8, 5)) { const j = y - pool[1] - 8; color = j % 6 === 5 || x % 9 === 0 ? M.azul[2] : j < 6 ? M.agua[2] : M.agua[3]; if (x < pool[0] + 11) color = M.azul[2]; }
    if (canto(pool, 10, 4, 12) && y < pool[1] + pool[3] - 8) color = y < pool[1] + 25 ? mezcla(hielo(x, y), '#2f5f9a', 0.32) : x < pool[0] + 15 ? mezcla(hielo(x, y), '#2f5f9a', 0.2) : hielo(x, y);
    c.px(x, y, color);
  }
  const [pa, pb] = mapa.pool;
  for (const [cx, cy, r, a, b] of [[52, 62, 26, 0.4, 2.6], [98, 104, 30, 3.4, 5.4], [60, 126, 22, 0.2, 2.2], [100, 52, 18, 3.6, 5.6]]) {
    for (let t = a; t < b; t += 0.012) { const [x, y] = [pa + cx + Math.cos(t) * r, pb + cy + Math.sin(t) * r * 0.6]; c.px(x, y, '#ffffff').px(x, y + 1, M.agua[2]); }
  }
  for (const s of mapa.floors) for (const [, a, b, w, h] of s.shapes) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) c.px(x, y, suelos[s.type](x, y));

  // Muros: remate visto desde arriba y cara frontal por debajo
  const estilo = new Array(W * H);
  for (const { style, rect: [a, b, w, h] } of mapa.walls) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) estilo[y * W + x] = style;
  const hay = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? undefined : estilo[y * W + x]);
  const pintado = new Uint8Array(W * H);
  const cara = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = hay(x, y);
    if (!s || hay(x, y + 1)) continue;
    for (let j = 0; j < CARA && y + 1 + j < H && !hay(x, y + 1 + j); j++) {
      const Y = y + 1 + j;
      const canto = (d) => !hay(x + d, y) && !hay(x + d, Y);
      let color = muros[s](x, j);
      if (s !== 'tronco' && (canto(-1) || canto(-2))) color = M.madera[canto(-1) ? 4 : 3];
      else if (s !== 'tronco' && (canto(1) || canto(2))) color = M.madera[canto(1) ? 0 : 1];
      c.px(x, Y, color);
      // Rincón junto a un muro lateral
      const rincon = [1, 2, 3, 4].find((d) => hay(x - d, Y));
      if (rincon) oscurecer(c, x, Y, 0.62 + rincon * 0.08);
      pintado[Y * W + x] = 1;
      cara[Y * W + x] = 1;
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = hay(x, y);
    if (!s) continue;
    const m = s === 'tronco' ? M.nieve : M.oscura;
    c.px(x, y, !hay(x, y - 1) || !hay(x - 1, y) ? m[5] : !hay(x + 1, y) ? m[1] : !hay(x, y + 1) ? m[2] : m[ruido(Math.floor(x / 6), y, 31) > 0.8 ? 3 : 4]);
    pintado[y * W + x] = 1;
  }
  const lleno = (x, y) => x >= 0 && y >= 0 && x < W && y < H && pintado[y * W + x];
  const nivel = (x, y) => (lleno(x, y) ? 0 : 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (lleno(x, y)) continue;
    if (lleno(x + 1, y) || lleno(x, y + 1) || lleno(x - 1, y) || lleno(x, y - 1)) { c.px(x, y, '#2c1624'); continue; }
    // Los muros proyectan sombra hacia abajo y hacia la derecha
    let d = 99;
    for (let k = 2; k <= 9; k++) if (!nivel(x, y - k) || !nivel(x - k, y) || !nivel(x - k, y - k)) { d = k; break; }
    if (d < 10) oscurecer(c, x, y, d < 5 ? 0.66 : d < 8 ? 0.79 : 0.9);
  }

  // Umbrales: penumbra bajo el dintel y un listón claro donde empieza la otra estancia
  for (const f of mapa.furniture.filter((f) => huecos[f.type].flat === 'dintel')) {
    const w = mueble(f.type).w - 10;
    const x0 = f.x - w / 2;
    for (let x = x0; x < x0 + w; x++) {
      for (let j = 0; j < 26; j++) oscurecer(c, x, f.y - 40 + j, j < 18 ? 0.62 : 0.8);
      M.clara.slice(1).reverse().forEach((k, j) => c.px(x, f.y - 5 + j, k));
    }
  }
  // Entre salón y comedor no hay muro: un listón en el suelo, de columna a columna
  const columnas = mapa.furniture.filter((f) => f.type === 'columna');
  for (let y = Math.min(...columnas.map((f) => f.y)); y < Math.max(...columnas.map((f) => f.y)); y++) [5, 4, 3, 1].forEach((k, i) => c.px(columnas[0].x - 2 + i, y, M.clara[k]));

  const planos = mapa.furniture.filter((f) => ['suelo', 'pared'].includes(huecos[f.type].flat));
  // Manchas de luz: ventanas en el suelo y resplandor de lámparas y fuegos
  for (const f of planos.filter((f) => f.type === 'ventana_cortina')) haz(c, f.x, f.y + 6, cara);
  for (const f of planos) {
    const dibujo = mueble(f.type);
    const [x, y] = [Math.round(f.x - dibujo.w / 2), f.y - dibujo.h];
    if (huecos[f.type].flat === 'pared') sombraDe(c, dibujo, x + 2, y + 3);
    else if (f.type.startsWith('alfombra')) sombraDe(c, dibujo, x + 1, y + 1);
  }
  for (const f of planos) { const d = mueble(f.type); pegar(c, d, Math.round(f.x - d.w / 2), f.y - d.h); }
  vallas(c);
  for (const f of planos.filter((f) => f.type === 'porton')) { const d = mueble(f.type); pegar(c, d, Math.round(f.x - d.w / 2), f.y - d.h); }
  // Sombra de cada mueble en el suelo, alargada hacia la derecha
  const sombra = new Float32Array(W * H).fill(1);
  for (const f of mapa.furniture) {
    const { shape, w, h, flat } = huecos[f.type];
    if (flat) continue;
    for (let y = f.y - h - 3; y < f.y + 6; y++) for (let x = Math.floor(f.x - w / 2 - 3); x < f.x + w / 2 + 14; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H || cara[y * W + x]) continue;
      const cae = (crece) => { const [i, j] = [x - f.x - 4, y - (f.y - h / 2) - 1]; return shape === 'rect' ? Math.abs(i) < w / 2 + crece && Math.abs(j) < h / 2 + crece * 0.6 : (i / (w / 2 + crece + 2)) ** 2 + (j / (h / 2 + crece * 0.6 + 1)) ** 2 < 1; };
      const k = cae(1) ? 0.6 : cae(5) ? 0.78 : 1;
      sombra[y * W + x] = Math.min(sombra[y * W + x], k);
    }
  }
  for (let i = 0; i < sombra.length; i++) if (sombra[i] < 1) oscurecer(c, i % W, Math.floor(i / W), sombra[i]);
  const LUCES = { chimenea: [0, -8, 74, 0.34], chimenea_piedra: [0, -8, 60, 0.3], lampara: [0, -34, 40, 0.26], mesilla: [0, -22, 30, 0.28], aplique: [0, -14, 34, 0.3], farola: [0, -10, 40, 0.3], ventana_luz: [0, 14, 30, 0.2], arbol: [0, -14, 50, 0.16] };
  for (const f of mapa.furniture) if (LUCES[f.type]) { const [dx, dy, r, k] = LUCES[f.type]; resplandor(c, f.x + dx, f.y + dy, r, k); }
  return c;
}

const VIOLETA = [0.92, 0.94, 1.08];
function oscurecer(c, x, y, k) {
  const i = (y * c.w + x) * 4;
  for (let j = 0; j < 3; j++) c.data[i + j] = Math.min(255, Math.round(c.data[i + j] * (k + (1 - k) * (VIOLETA[j] - 0.92) * 1.4)));
}

/** Luz cálida en tres anillos, como en pixel art: sin degradado continuo. */
function resplandor(c, cx, cy, radio, fuerza) {
  for (let y = Math.max(0, cy - radio); y < Math.min(H, cy + radio); y++) for (let x = Math.max(0, cx - radio); x < Math.min(W, cx + radio); x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.25) / radio + ((x + y) % 2) * 0.03;
    if (d >= 1) continue;
    const k = fuerza * (d < 0.35 ? 1 : d < 0.68 ? 0.6 : 0.28);
    const i = (y * c.w + x) * 4;
    [1, 0.72, 0.2].forEach((v, j) => { c.data[i + j] = Math.min(255, Math.round(c.data[i + j] * (1 + k * v * 0.75))); });
  }
}

/** Luz de una ventana sobre el suelo, inclinada hacia la derecha. */
function haz(c, x0, y0, cara) {
  for (let j = 0; j < 44; j++) for (let i = -12; i < 12; i++) {
    if (Math.abs(i) < 1 || j === 20 || j === 21) continue;
    const [x, y] = [x0 + i + Math.floor(j * 0.45), y0 + j];
    if (y >= H || x >= W || cara[y * W + x]) continue;
    const o = (y * W + x) * 4;
    [1.2, 1.2, 1.24].forEach((v, k) => { c.data[o + k] = Math.min(255, Math.round(c.data[o + k] * v)); });
  }
}

function sombraDe(c, v, x, y) {
  for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) if (v.alpha(i, j) && x + i < W && y + j < H) oscurecer(c, x + i, y + j, 0.7);
}

/** Verja de hierro entre pilares de piedra con nieve encima. */
function vallas(c) {
  const pilar = (x, y, alto) => {
    for (let j = 0; j < 7; j++) for (let i = 0; i < 20 - j; i++) if (x - 4 + i < W && y - 3 + j < H) oscurecer(c, x - 4 + i, y - 3 + j, 0.75);
    const v = new Lienzo(20, alto + 10);
    for (let j = 0; j < alto; j += 6) for (let i = -((j / 6) % 2) * 4; i < 14; i += 8) {
      for (let b = 0; b < 6 && j + b < alto; b++) for (let a = 0; a < 8; a++) if (i + a >= 0 && i + a < 14) v.px(3 + i + a, 8 + j + b, a === 7 || b === 5 ? M.piedra[0] : tono(M.piedra, 0.72 - 0.035 * (i + a) + (a === 0 || b === 0 ? 0.22 : 0), a, b, 0.2));
    }
    v.rect(2, 8, 16, 2, M.piedra[4]).rect(2, 10, 16, 1, M.piedra[0]);
    cojin(v, 1, 1, 18, 8, 4, M.nieve, 4, 0.15);
    v.outline('#2c1624');
    pegar(c, v, x - 10, y - alto - 10);
  };
  for (const [a, b, w, h] of mapa.fences.filter(([, , w, h]) => h > w)) {
    for (let y = b; y < b + h; y++) if (a + 9 < W) { c.px(a + 3, y, M.hierro[0]).px(a + 4, y, M.hierro[5]).px(a + 5, y, M.hierro[3]).px(a + 6, y, M.hierro[1]); oscurecer(c, a + 7, y, 0.75); oscurecer(c, a + 8, y, 0.8); }
    for (let y = b + 70; y < b + h - 40; y += 62) pilar(a + 5, y, 24);
  }
  for (const [a, b, w, h] of mapa.fences.filter(([, , w, h]) => w >= h)) {
    const base = b + h;
    for (let x = a; x < a + w; x++) for (let j = 0; j < 5; j++) if (base + j < H) oscurecer(c, x, base + j, 0.78);
    for (let y = base - 30; y < base - 7; y++) for (let x = a + 1; x < a + w; x += 6) c.px(x, y, M.hierro[5]).px(x + 1, y, M.hierro[3]).px(x + 2, y, M.hierro[0]);
    for (const y of [base - 26, base - 12]) c.rect(a, y, w, 1, M.hierro[5]).rect(a, y + 1, w, 1, M.hierro[2]).rect(a, y + 2, w, 1, M.hierro[0]);
    for (let x = a; x < a + w; x++) for (let j = 0; j < 8; j++) c.px(x, base - 8 + j, j < 3 ? tono(M.nieve, 0.95 - j * 0.12, x, j) : M.piedra[x % 12 === 0 || j === 7 ? 0 : j === 3 ? 1 : x % 12 === 1 ? 4 : 3]);
    if (w > 100) { const n = 7; for (let i = 0; i <= n; i++) pilar(Math.round(a + 5 + (i * (w - 10)) / n), base, h - 2); }
    else pilar(a < W / 2 ? a + 13 : a + w - 13, base, h);
  }
}

function pegar(c, v, x, y) {
  for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) {
    const X = x + i;
    const Y = y + j;
    if (v.alpha(i, j) && X >= 0 && Y >= 0 && X < W && Y < H) c.data.set(v.data.subarray((j * v.w + i) * 4, (j * v.w + i) * 4 + 4), (Y * W + X) * 4);
  }
}
