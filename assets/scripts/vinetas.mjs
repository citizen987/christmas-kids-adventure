/**
 * Viñetas de la hoja del caso: dónde está cada regalo, como se ve al jugar. Se montan con los PNG ya guardados,
 * así que cambian con ellos. Miden lo que deja libre el marco de madera.
 */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { hielo, nieve } from './escenario/exterior.mjs';
import { oscurecer } from './escenario/luces.mjs';
import { suelos } from './escenario/suelos.mjs';
import { Lienzo } from './lienzo.mjs';
import { POSTURAS } from './personajes/posturas.mjs';

const LADO = 42;

const leer = (ruta) => PNG.sync.read(readFileSync(new URL(`../graficos/${ruta}.png`, import.meta.url)));
const trozo = (png, x, y, w, h) => {
  const c = new Lienzo(w, h);
  PNG.bitblt(png, { data: c.data, width: w, height: h }, x, y, w, h, 0, 0);
  return c;
};
export const suelto = (ruta) => { const png = leer(ruta); return trozo(png, 0, 0, png.width, png.height); };
/** Un personaje quieto, de frente o de lado. */
export const quieto = (id, vista = 0) => {
  const png = leer(`personaje/${id}`);
  const [w, h] = [png.width / POSTURAS, png.height / 3];
  return trozo(png, 0, vista * h, w, h);
};
const DE_LADO = 2;

/** `piezas`: `[dibujo, x, y]` de su esquina, de atrás adelante. Lo que se sale, se corta. `sombras`: `[x, y, rx, ry]`. */
function vineta(suelo, sombras, piezas) {
  const c = new Lienzo(LADO, LADO);
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    c.px(x, y, suelo(x, y));
    if (sombras.some(([a, b, rx, ry]) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 <= 1)) oscurecer(c, x, y, 0.72);
  }
  for (const [d, dx, dy] of piezas) for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
    const [i, j] = [x + dx, y + dy];
    if (d.alpha(x, y) && i >= 0 && j >= 0 && i < LADO && j < LADO) c.data.set(d.data.subarray((y * d.w + x) * 4, (y * d.w + x) * 4 + 4), (j * LADO + i) * 4);
  }
  return c;
}

const muneco = (id, piezas = []) => vineta(nieve, [], [[suelto(`mueble/${id}`), 2, 0], ...piezas]);
/** El hielo de la piscina donde duerme Siro. */
const helado = (x, y) => hielo(x + 403, y + 646);
/** Apoyada abajo: por arriba se corta el aire por donde suben las pompas. */
const banera = (id) => { const d = suelto(`mueble/${id}`); return vineta(suelos.azulejo, [[21, 37, 24, 4.4]], [[d, -4, LADO - d.h]]); };

export const vinetas = () => ({
  zuco_encima: vineta(suelos.baldosa, [[21, 39, 12, 3.4]], [[quieto('zuco_sentado'), 4, -1]]),
  zuco_se_va: vineta(suelos.baldosa, [[11, 37, 10, 3.4], [27, 24, 12, 3.4]], [[quieto('zuco', DE_LADO), 8, -3], [suelto('objeto/regalo_rojo'), 3, 22]]),
  siro_abrazado: vineta(helado, [[21, 34, 20, 4.4]], [[quieto('siro_dormido'), -1, 7]]),
  siro_con_pelota: vineta(helado, [[11, 37, 10, 3.4], [25, 24, 14, 3.4]], [[quieto('siro_con_pelota', DE_LADO), -7, -3], [suelto('objeto/regalo_azul'), 3, 22]]),
  muneco_sin_nada: muneco('muneco_sin_nada'),
  muneco_con_nariz: muneco('muneco_con_nariz'),
  muneco_con_bufanda: muneco('muneco_con_bufanda'),
  muneco_terminado: muneco('muneco_nieve', [[suelto('objeto/regalo_dorado'), 1, 25]]),
  banera_llena: banera('banera'),
  banera_vacia: vineta(suelos.azulejo, [[21, 30, 24, 4.4], [31, 39, 9, 2.4]], [[suelto('mueble/banera_vacia'), -4, -9], [suelto('objeto/regalo_morado'), 23, 24]]),
});
