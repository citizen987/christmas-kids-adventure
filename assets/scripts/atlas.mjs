/**
 * Complemento de Vite: junta los PNG sueltos de `assets/graficos/` en un solo atlas.
 * En el repositorio cada dibujo es un archivo; al móvil llega una única imagen.
 * El módulo `virtual:atlas` da su dirección y la posición de cada dibujo.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { POSTURAS } from './personajes/posturas.mjs';

const ORIGEN = fileURLToPath(new URL('../graficos/', import.meta.url));
const CACHE = fileURLToPath(new URL('../../node_modules/.cache/atlas/', import.meta.url));
/** Ancho, para que el alto no pase de lo que admite cualquier móvil. */
const ANCHO = 1024;
const VISTAS = ['down', 'up', 'side'];

/** Trozos de cada imagen. Los personajes son hojas de `POSTURAS` × 3 vistas; las animaciones y los cambios, tiras de dibujos tan anchos como el mueble quieto. */
function trozos(grupo, id, png) {
  if (grupo === 'animacion' || grupo === 'cambio') {
    const w = PNG.sync.read(readFileSync(`${ORIGEN}mueble/${id}.png`)).width;
    return Array.from({ length: png.width / w }, (_, n) => ({ id: `${grupo}/${id}/${n}`, png, sx: n * w, sy: 0, w, h: png.height }));
  }
  if (grupo !== 'personaje') return [{ id: `${grupo}/${id}`, png, sx: 0, sy: 0, w: png.width, h: png.height }];
  const w = png.width / POSTURAS;
  const h = png.height / 3;
  return VISTAS.flatMap((vista, fila) => Array.from({ length: POSTURAS }, (_, n) => ({ id: `${grupo}/${id}/${vista}/${n}`, png, sx: n * w, sy: fila * h, w, h })));
}

/** Borde de un píxel que despega a los personajes del suelo: crema y casi transparente, para que no se vea como una línea. */
const BORDE = [255, 236, 196, 56];

/** El borde de un fotograma, con un píxel más por cada lado. Por debajo no lleva: ahí está la sombra. */
function borde({ id, png, sx, sy, w, h }) {
  const pintado = (x, y) => x >= 0 && y >= 0 && x < w && y < h && png.data[((sy + y) * png.width + sx + x) * 4 + 3] > 0;
  const out = new PNG({ width: w + 2, height: h + 2, fill: true });
  out.data.fill(0);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (!pintado(x, y) && (pintado(x - 1, y) || pintado(x + 1, y) || pintado(x, y + 1))) out.data.set(BORDE, ((y + 1) * out.width + x + 1) * 4);
  }
  return { id: `borde/${id}`, png: out, sx: 0, sy: 0, w: w + 2, h: h + 2 };
}

/** Filas transparentes por encima del dibujo: dicen dónde tiene la cabeza cada personaje. */
function vacias({ png, sx, sy, w, h }) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (png.data[((sy + y) * png.width + sx + x) * 4 + 3]) return y;
  return h;
}

function empaquetar() {
  const archivos = [];
  const piezas = [];
  for (const grupo of readdirSync(ORIGEN, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    for (const nombre of readdirSync(ORIGEN + grupo).filter((n) => n.endsWith('.png')).sort()) {
      const ruta = `${ORIGEN}${grupo}/${nombre}`;
      archivos.push(ruta);
      const nuevos = trozos(grupo, nombre.slice(0, -4), PNG.sync.read(readFileSync(ruta)));
      piezas.push(...nuevos);
      if (grupo === 'personaje') piezas.push(...nuevos.map(borde));
    }
  }
  // Muchos fotogramas tienen la misma silueta: su borde se guarda una sola vez.
  const iguales = new Map();
  const repetidas = [];
  for (const p of piezas.filter(({ id }) => id.startsWith('borde/'))) {
    const clave = `${p.w} ${p.png.data.toString('base64')}`;
    if (iguales.has(clave)) repetidas.push([p, iguales.get(clave)]);
    else iguales.set(clave, p);
  }
  for (const [p] of repetidas) piezas.splice(piezas.indexOf(p), 1);
  piezas.sort((a, b) => b.h - a.h || (a.id < b.id ? -1 : 1));
  const frames = {};
  let x = 0;
  let y = 0;
  let fila = 0;
  for (const p of piezas) {
    if (x + p.w > ANCHO) { x = 0; y += fila + 1; fila = 0; }
    frames[p.id] = { frame: { x, y, w: p.w, h: p.h }, top: vacias(p) };
    x += p.w + 1;
    fila = Math.max(fila, p.h);
  }
  for (const [p, igual] of repetidas) frames[p.id] = frames[igual.id];
  const hoja = new PNG({ width: ANCHO, height: y + fila, fill: true });
  hoja.data.fill(0);
  for (const p of piezas) PNG.bitblt(p.png, hoja, p.sx, p.sy, p.w, p.h, frames[p.id].frame.x, frames[p.id].frame.y);
  return { archivos, frames, png: PNG.sync.write(hoja, { filterType: 0, deflateLevel: 9, deflateStrategy: 0 }) };
}

export function atlas() {
  const id = 'virtual:atlas';
  return {
    name: 'atlas',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(source) {
      if (source !== `\0${id}`) return undefined;
      const { archivos, frames, png } = empaquetar();
      for (const a of archivos) this.addWatchFile(a);
      mkdirSync(CACHE, { recursive: true });
      writeFileSync(`${CACHE}atlas.png`, png);
      return `import url from ${JSON.stringify(`${CACHE}atlas.png`)};\nexport { url };\nexport const frames = ${JSON.stringify(frames)};`;
    },
  };
}
