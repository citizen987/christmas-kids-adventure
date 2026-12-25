/** Suelos y muros: piezas de 16×16. */
import { Lienzo, azar } from './lienzo.mjs';
import { P } from './paleta.mjs';

const T = 16;
const tile = (color, draw) => {
  const c = new Lienzo(T, T).rect(0, 0, T, T, color);
  draw?.(c);
  return c;
};
const motas = (c, seed, n, color) => {
  const r = azar(seed);
  for (let i = 0; i < n; i++) c.px(Math.floor(r() * T), Math.floor(r() * T), color);
};
const ladrillos = (c, line, light) => {
  for (let y = 0; y < T; y += 4) {
    c.rect(0, y + 3, T, 1, line);
    for (let x = (y / 4) % 2 ? 2 : 6; x < T; x += 8) c.rect(x, y, 1, 3, line);
    c.rect((y * 3) % 12, y, 3, 1, light);
  }
};

export function suelos() {
  const nieveEncima = (c) => {
    c.rect(0, 0, T, 4, P.blanco);
    for (const [x, h] of [[1, 2], [5, 1], [8, 3], [12, 2]]) c.rect(x, 4, 3, h, P.blanco).rect(x, 4 + h, 3, 1, P.nieveO);
  };
  return {
    vacio: tile('#1c2440'),
    parque: tile(P.suelo, (c) => {
      for (const y of [3, 7, 11, 15]) c.rect(0, y, T, 1, P.sueloO);
      for (const [x, y] of [[4, 0], [12, 4], [7, 8], [14, 12]]) c.rect(x, y, 1, 3, P.sueloO);
      c.rect(8, 1, 3, 1, '#dcab78').rect(2, 9, 3, 1, '#dcab78');
    }),
    moqueta: tile('#b34a55', (c) => {
      for (let y = 0; y < T; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < T; x += 4) c.px(x + 1, y + 1, '#c96068');
    }),
    baldosa: tile('#e9eef0', (c) => {
      c.rect(0, 0, 8, 8, '#bcdccd').rect(8, 8, 8, 8, '#bcdccd');
      c.rect(1, 1, 2, 1, '#d5ebe0').rect(9, 9, 2, 1, '#d5ebe0');
    }),
    escalera: tile(P.maderaC, (c) => {
      c.rect(0, 0, T, T, P.rojo);
      for (const y of [0, 8]) c.rect(0, y, T, 1, P.rojoC).rect(0, y + 5, T, 3, P.rojoO);
    }),
    umbral: tile(P.madera, (c) => c.rect(0, 0, T, 1, P.maderaC).rect(0, 7, T, 1, P.maderaO).rect(0, 15, T, 1, P.maderaO)),
    tejado: tile('#8a3242', (c) => {
      for (const y of [0, 8]) for (let x = 0; x < T; x += 8) {
        const o = (x + (y ? 4 : 0)) % T;
        for (let i = 0; i < 8; i++) {
          const hueco = i === 7;
          c.rect((o + i) % T, y, 1, hueco ? 8 : 7, hueco ? '#6a2336' : '#a03c4a').px((o + i) % T, y + 7, '#6a2336');
          if (!hueco) c.rect((o + i) % T, y, 1, i % 3 ? 3 : 2, P.nieve);
        }
      }
    }),
    valla: tile(P.nieve, (c) => {
      c.rect(0, 7, T, 2, P.madera).rect(0, 12, T, 2, P.madera);
      for (const x of [1, 6, 11]) c.rect(x, 4, 4, 12, P.maderaC).rect(x + 3, 4, 1, 12, P.maderaO).rect(x, 2, 4, 3, P.blanco);
    }),
    nieve: tile(P.nieve, (c) => { c.rect(3, 5, 3, 1, P.nieveO).rect(10, 12, 4, 1, P.nieveO); motas(c, 4, 4, P.blanco); }),
    camino: tile('#c3b8ad', (c) => {
      c.round(0, 0, 8, 7, '#d8cec2').round(9, 1, 7, 6, '#cdc2b6').round(1, 8, 6, 7, '#cdc2b6').round(8, 8, 8, 7, '#d8cec2');
      c.rect(2, 1, 3, 1, P.blanco).rect(11, 9, 3, 1, P.blanco);
    }),
    borde_piscina: tile(P.grisC, (c) => c.rect(0, 15, T, 1, P.gris).rect(15, 0, 1, T, P.gris).rect(0, 0, 9, 3, P.blanco).rect(2, 3, 4, 1, P.blanco)),
    hielo: tile(P.hielo, (c) => {
      for (let i = 0; i < 6; i++) c.px(3 + i, 9 - i, P.hieloC).px(4 + i, 9 - i, P.hieloC);
      for (let i = 0; i < 4; i++) c.px(10 + i, 14 - i, P.hieloC);
      c.rect(11, 5, 3, 1, P.hieloO);
    }),
    tablones: tile('#9b7355', (c) => {
      for (const x of [5, 11]) c.rect(x, 0, 1, T, '#75523c');
      c.px(2, 2, '#5b3d2c').px(8, 9, '#5b3d2c').px(13, 4, '#5b3d2c');
    }),
    // Muros: remate visto desde arriba y cara frontal.
    muro_remate: tile('#5b3b4b', (c) => c.rect(0, 0, T, 1, '#6f4b5c')),
    muro_cara: tile(P.crema, (c) => {
      for (const x of [2, 10]) c.rect(x, 0, 2, 10, '#f7ebd3');
      c.rect(0, 0, T, 2, P.cremaO).rect(0, 10, T, 6, P.madera).rect(0, 10, T, 1, P.maderaC).rect(0, 15, T, 1, P.maderaO);
      c.rect(7, 12, 1, 3, P.maderaO).rect(15, 12, 1, 3, P.maderaO);
    }),
    ladrillo_remate: tile(P.nieve, (c) => c.rect(0, 14, T, 2, P.nieveO)),
    ladrillo_cara: tile('#b4554a', (c) => { ladrillos(c, '#8d3e3b', '#cb7060'); nieveEncima(c); }),
    madera_caseta_remate: tile('#5b3b2b', (c) => c.rect(0, 0, T, 1, '#75503a')),
    madera_caseta_cara: tile('#8a5a3c', (c) => {
      for (const x of [4, 9, 14]) c.rect(x, 0, 1, T, '#633d29');
      c.rect(0, 0, T, 3, P.blanco).rect(0, 3, T, 1, P.nieveO).rect(0, 15, T, 1, '#633d29');
    }),
  };
}
