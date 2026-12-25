/** Muebles: salón y aparadores del comedor. */
import { M, cajon, cilindro, cojin, dibujo, esfera, frente, mueble, tapa, tono } from '../volumen.mjs';
import { hueco, fuego } from './piezas.mjs';

const maceta = (c, x, y, w, h) => {
  cilindro(c, x + 1, y + 3, w - 2, h - 3, M.naranja); cilindro(c, x, y, w, 4, M.naranja);
  c.rect(x, y + 4, w, 1, M.naranja[0]).ellipse(x + w / 2 - 0.5, y + 1, w / 2 - 1.5, 1.2, M.oscura[1]);
};

export const salon = (r) => ({
  chimenea: dibujo(60, 66, (c) => {
    frente(c, 14, 1, 32, 26, M.ladrillo); frente(c, 4, 26, 52, 39, M.ladrillo);
    for (let y = 3; y < 64; y += 5) for (let x = 5 + ((y % 2) * 4); x < 55; x += 9) if (y > 27 || (x > 14 && x < 38)) c.rect(x, y, 8, 4, M.ladrillo[r() > 0.55 ? 3 : 2]).rect(x, y, 8, 1, M.ladrillo[4]).rect(x, y + 4, 9, 1, M.ladrillo[0]);
    mueble(c, 1, 21, 58, 6, 5, M.clara); c.rect(3, 32, 54, 1, M.ladrillo[0]);
    c.suave(14, 37, 32, 28, 9, M.piedra[1]).suave(14, 36, 32, 28, 9, M.piedra[4]).suave(17, 39, 26, 26, 8, '#1a0f1c').rect(17, 50, 26, 15, '#1a0f1c').rect(19, 42, 3, 20, '#3a1c22');
    fuego(c, 29.5, 54, 1.2); cilindro(c, 20, 60, 20, 4, M.oscura); c.ellipse(20, 61.5, 2, 2, M.clara[4]);
    frente(c, 10, 62, 40, 3, M.piedra);
    for (const x of [6, 50]) { cilindro(c, x, 14, 4, 9, M.rojo); c.rect(x + 1, 11, 2, 3, '#ffd86a'); }
    for (let x = 16; x < 44; x += 3) esfera(c, x, 21, 3, 2.4, M.hoja, 0.05);
    for (const x of [20, 30, 39]) c.rect(x, 20, 2, 2, M.rojo[4]);
  }),
  mesa_centro: dibujo(44, 32, (c) => {
    c.rect(5, 20, 34, 7, M.oscura[0]); for (const x of [3, 37]) cilindro(c, x, 18, 4, 13, M.madera);
    frente(c, 2, 17, 40, 5, M.madera); tapa(c, 1, 3, 42, 15, M.clara, 3);
    mueble(c, 7, 5, 11, 7, 2, M.azul); c.ellipse(31, 12, 5, 2.6, M.madera[2]).ellipse(30, 10.5, 5, 3, M.blanco[5]); cilindro(c, 28, 5, 5, 5, M.rojo); c.rect(28, 5, 5, 1, M.oscura[1]).px(30, 2, M.blanco[4]).px(31, 0, M.blanco[4]);
  }),
  vitrina: dibujo(46, 66, (c) => {
    cojin(c, 2, 1, 42, 16, 8, M.madera, 3); mueble(c, 1, 9, 44, 5, 27, M.madera); mueble(c, 1, 38, 44, 6, 21, M.madera);
    for (const x of [4, 24]) {
      hueco(c, x, 17, 18, 18, M.oscura); c.rect(x, 26, 18, 1, M.madera[4]).rect(x, 27, 18, 1, M.oscura[0]);
      for (const [i, j] of [[5, 22], [13, 22], [5, 31], [13, 31]]) { esfera(c, x + i, j, 3.2, 3.2, M.blanco, 0.1); c.ellipse(x + i, j, 1.3, 1.3, M.azul[4]); }
      for (let k = 0; k < 8; k++) c.px(x + 4 + k, 25 - k, M.agua[5]);
      cajon(c, x, 47, 18, 15, M.madera, x < 10 ? 14 : 2, 7);
    }
  }),
  aparador: dibujo(36, 42, (c) => {
    mueble(c, 1, 14, 34, 9, 18, M.madera); for (const x of [3, 14, 25]) { cajon(c, x, 25, x === 14 ? 9 : 8, 6, M.madera); cajon(c, x, 32, x === 14 ? 9 : 8, 7, M.madera); }
    esfera(c, 9, 12, 4.5, 5, M.azul); c.rect(7, 6, 5, 2, M.azul[4]); esfera(c, 9, 4, 4, 3, M.hoja, 0.1); c.px(7, 3, M.rojo[4]).px(11, 4, M.rojo[4]);
    c.rect(21, 7, 10, 11, M.oro[2]).rect(20, 6, 10, 11, M.oro[4]).rect(22, 8, 6, 7, M.agua[4]).rect(23, 11, 4, 4, M.pino[3]);
  }),
  reloj: dibujo(20, 58, (c) => {
    cojin(c, 2, 1, 16, 16, 6, M.madera, 3); mueble(c, 1, 8, 18, 2, 14, M.madera); mueble(c, 3, 23, 14, 2, 24, M.madera); mueble(c, 1, 47, 18, 3, 7, M.madera);
    esfera(c, 9.5, 14, 6, 6, M.oro); c.ellipse(9.5, 14, 4.6, 4.6, M.crema[5]).rect(9, 10, 1, 5, '#21112b').rect(9, 14, 4, 1, '#21112b');
    hueco(c, 6, 27, 8, 18, M.oscura); c.rect(9, 27, 1, 11, M.oro[3]); esfera(c, 9.5, 39, 2.6, 2.6, M.oro);
  }),
  planta: dibujo(22, 40, (c) => {
    for (const [x, y, k] of [[5, 18, 5], [16, 18, 5], [10, 20, 5], [4, 11, 4.5], [16, 11, 4.5], [10, 12, 5.5], [10, 6, 5]]) esfera(c, x, y, k, k * 0.95, M.hoja, y < 9 ? 0.12 : y > 16 ? -0.12 : 0);
    for (const [x, y] of [[5, 13], [13, 16], [8, 6], [15, 8], [10, 20]]) c.rect(x, y, 2, 2, M.rojo[4]).px(x + 1, y + 1, M.rojo[2]);
    maceta(c, 4, 24, 14, 14);
  }),
  lampara: dibujo(20, 52, (c) => {
    cilindro(c, 9, 14, 2, 33, M.oro); esfera(c, 9.5, 48, 6, 2.6, M.oro);
    for (let j = 0; j < 14; j++) cilindro(c, 5 - Math.floor(j / 4), 1 + j, 10 + Math.floor(j / 4) * 2, 1, ['#c07a2c', '#e8a844', '#ffcc68', '#ffde88', '#ffefb0', '#fffbe0']);
    c.rect(2, 14, 16, 1, '#c98434');
  }),
  cama_perro: dibujo(42, 26, (c) => { esfera(c, 20.5, 14, 19.5, 11, M.cuero); c.ellipse(20.5, 12, 14.5, 6.8, M.cuero[0]); esfera(c, 20.5, 13.5, 13, 5.5, M.crema, 0.1); c.rect(17, 13, 7, 2, M.pino[3]).ellipse(17, 12.5, 1.3, 1.3, M.pino[3]).ellipse(17, 15, 1.3, 1.3, M.pino[3]).ellipse(24, 12.5, 1.3, 1.3, M.pino[3]).ellipse(24, 15, 1.3, 1.3, M.pino[3]); }),
});
