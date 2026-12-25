/** Fondo del escenario, pintado píxel a píxel a partir de `data/`. Cada función es una capa. */
import { Lienzo, ruido, manchas } from '../lienzo.mjs';
import { M, mezcla } from '../volumen.mjs';
import { nieve, distanciaCamino, piedra, hielo } from './exterior.mjs';
import { oscurecer, resplandor, haz, sombraDe, pegar } from './luces.mjs';
import { muros } from './muros.mjs';
import { mapa, huecos, W, H, CARA, mueble, enLosas, enRedondeado } from './plano.mjs';
import { suelos } from './suelos.mjs';
import { vallas } from './vallas.mjs';

/** Luz de cada mueble que alumbra: desplazamiento, radio y fuerza. */
const LUCES = { chimenea: [0, -8, 74, 0.34], chimenea_piedra: [0, -8, 60, 0.3], lampara: [0, -34, 40, 0.26], mesilla: [0, -22, 30, 0.28], aplique: [0, -14, 34, 0.3], farola: [0, -10, 40, 0.3], ventana_luz: [0, 14, 30, 0.2], arbol: [0, -20, 60, 0.24], puerta_casa: [0, 14, 40, 0.3] };

export function escenario() {
  const c = new Lienzo(W, H);
  fuera(c);
  interiores(c);
  const cara = paredes(c);
  umbrales(c);
  decoracion(c, cara);
  sombras(c, cara);
  for (const f of mapa.furniture) if (LUCES[f.type]) { const [dx, dy, r, k] = LUCES[f.type]; resplandor(c, f.x + dx, f.y + dy, r, k); }
  return c;
}

/** Nieve, camino, losas y piscina: todo lo que no tiene suelo de casa. */
function fuera(c) {
  const dentroCasa = new Uint8Array(W * H);
  for (const { rects } of mapa.floors) for (const [a, b, w, h] of rects) for (let y = b; y < b + h; y++) dentroCasa.fill(1, y * W + a, y * W + a + w);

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
}

function interiores(c) {
  for (const { type, rects } of mapa.floors) for (const [a, b, w, h] of rects) for (let y = b; y < b + h; y++) for (let x = a; x < a + w; x++) c.px(x, y, suelos[type](x, y));
}

/** Devuelve qué píxeles son cara de muro: ahí no caen sombras ni luces del suelo. */
function paredes(c) {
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
  return cara;
}

function umbrales(c) {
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
}

/** Alfombras, cuadros y demás dibujos planos, con la luz de las ventanas. */
function decoracion(c, cara) {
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
}

function sombras(c, cara) {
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
}
