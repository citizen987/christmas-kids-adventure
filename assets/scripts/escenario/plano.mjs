/** El mapa y los dibujos sueltos con los que se pinta el fondo. */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { compile } from '../../../tools/content/compile.ts';
import { isFixed } from '../../../src/logic/world/things.ts';
import { Lienzo } from '../lienzo.mjs';

const { map, furniture } = compile();
export const huecos = furniture;
/** Sin los muebles que se mueven o desaparecen durante la partida: esos los pinta el juego. */
export const mapa = { ...map, furniture: map.furniture.filter((f) => isFixed(f, furniture)) };
export const { w: W, h: H } = mapa.size;
export const CARA = mapa.wallFace;

/** Como una elipse, pero más cuadrada: así son los bordes de losas de la piscina y la fuente. */
export const enLosas = ([cx, cy, rx, ry], x, y, crece = 0) => Math.abs((x - cx) / (rx + crece)) ** 3 + Math.abs((y - cy) / (ry + crece)) ** 3 <= 1;
export const enRedondeado = ([a, b, w, h], x, y, margen, r) => {
  const dx = Math.max(a + margen + r - x, x - (a + w - margen - r), 0);
  const dy = Math.max(b + margen + r - y, y - (b + h - margen - r), 0);
  return dx * dx + dy * dy <= r * r;
};

/** Dibujos sueltos ya guardados: así también cuentan los retoques hechos a mano. */
const leidos = {};
export const mueble = (id) => {
  if (!leidos[id]) {
    const { width, height, data } = PNG.sync.read(readFileSync(new URL(`../../graficos/mueble/${id}.png`, import.meta.url)));
    leidos[id] = new Lienzo(width, height);
    leidos[id].data.set(data);
  }
  return leidos[id];
};
