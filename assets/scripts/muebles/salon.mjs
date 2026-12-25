/** Muebles: salón y comedor. */
import { M, cajon, cilindro, cojin, dibujo, esfera, frente, mueble, tapa, tono } from '../volumen.mjs';
import { hueco, fuego } from './piezas.mjs';

const sillon = (m) => dibujo(34, 36, (c) => {
  cojin(c, 3, 1, 28, 24, 8, m, 5);
  c.rect(9, 17, 16, 1, m[0]);
  cojin(c, 7, 17, 20, 11, 4, m, 4, 0.2);
  frente(c, 6, 27, 22, 7, m);
  cojin(c, 1, 12, 8, 22, 4, m, 3); cojin(c, 25, 12, 8, 22, 4, m, 3, 0.02);
  for (const x of [11, 17, 23]) c.px(x, 9, m[1]).px(x, 8, m[5]);
  c.rect(3, 34, 3, 1, M.oscura[1]).rect(28, 34, 3, 1, M.oscura[1]);
});

const silla = (c, x, y) => { cojin(c, x, y, 15, 19, 5, M.madera, 3); c.suave(x + 3, y + 3, 9, 12, 3, M.cuero[1]); cojin(c, x + 3, y + 4, 9, 11, 3, M.cuero, 3, 0.15); };

const sillaEspaldas = (c, x, y) => {
  cilindro(c, x + 1, y + 16, 2, 7, M.oscura); cilindro(c, x + 12, y + 16, 2, 7, M.oscura);
  cojin(c, x, y, 15, 18, 4, M.madera, 3);
  for (const i of [4, 7, 10]) c.rect(x + i, y + 4, 1, 10, M.madera[1]).rect(x + i + 1, y + 4, 1, 10, M.madera[5]);
};

const plato = (c, x, y) => c.ellipse(x + 1, y + 1.5, 6, 4, M.blanco[2]).ellipse(x, y, 6, 4, M.verde[3]).ellipse(x, y, 5, 3.2, M.blanco[5]).ellipse(x, y, 3.2, 1.9, M.blanco[2]).ellipse(x, y + 0.4, 2.8, 1.4, M.blanco[4]);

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
  sofa_espalda: dibujo(72, 40, (c) => {
    cojin(c, 6, 1, 60, 16, 5, M.cuero, 5, 0.2); for (const x of [26, 46]) c.rect(x, 3, 1, 12, M.cuero[1]);
    cojin(c, 10, 2, 13, 11, 4, M.mostaza, 4); cojin(c, 49, 2, 13, 11, 4, M.verde, 4);
    cojin(c, 1, 4, 10, 32, 5, M.cuero, 4); cojin(c, 61, 4, 10, 32, 5, M.cuero, 4);
    cojin(c, 3, 13, 66, 10, 5, M.cuero, 4, 0.18); frente(c, 4, 21, 64, 15, M.cuero);
    for (const x of [25, 46]) c.rect(x, 23, 1, 11, M.cuero[1]).rect(x + 1, 23, 1, 11, M.cuero[4]);
    for (const x of [5, 63]) cilindro(c, x, 36, 4, 3, M.oscura);
  }),
  sillon: sillon(M.mostaza),
  sillon_rojo: sillon(M.cuero),
  mesa_centro: dibujo(44, 32, (c) => {
    c.rect(5, 20, 34, 7, M.oscura[0]); for (const x of [3, 37]) cilindro(c, x, 18, 4, 13, M.madera);
    frente(c, 2, 17, 40, 5, M.madera); tapa(c, 1, 3, 42, 15, M.clara, 3);
    mueble(c, 7, 5, 11, 7, 2, M.azul); c.ellipse(31, 12, 5, 2.6, M.madera[2]).ellipse(30, 10.5, 5, 3, M.blanco[5]); cilindro(c, 28, 5, 5, 5, M.rojo); c.rect(28, 5, 5, 1, M.oscura[1]).px(30, 2, M.blanco[4]).px(31, 0, M.blanco[4]);
  }),
  mesa_comedor: dibujo(124, 92, (c) => {
    for (const x of [22, 42, 62, 82]) silla(c, x, 1);
    silla(c, 2, 31); silla(c, 106, 31);
    c.rect(20, 60, 84, 12, M.oscura[0]);
    // Mantel: cae por delante con pliegues
    for (let x = 12; x < 111; x++) { const o = Math.round(1.3 * Math.sin(x / 3.2)); for (let y = 52; y < 69 + o; y++) c.px(x, y, tono(M.blanco, 0.6 + 0.25 * Math.sin(x / 3.2) - (y - 52) * 0.012, x, y, 0.3)); }
    cojin(c, 11, 18, 101, 38, 9, M.blanco, 3, 0.2);
    c.rect(14, 33, 95, 9, M.rojo[3]).rect(14, 33, 95, 1, M.rojo[5]).rect(14, 41, 95, 1, M.rojo[1]);
    for (let x = 18; x < 108; x += 8) c.rect(x, 37, 2, 1, M.oro[4]);
    for (const x of [29, 49, 69, 89]) { plato(c, x, 25); plato(c, x, 49); c.rect(x + 7, 23, 1, 4, M.metal[2]).rect(x + 7, 47, 1, 4, M.metal[2]); }
    plato(c, 20, 37); plato(c, 102, 37);
    c.ellipse(61, 40, 12, 5, M.rojo[1]).ellipse(60, 38, 12, 5.5, M.metal[4]).ellipse(60, 37.5, 9.5, 4, M.metal[2]);
    esfera(c, 60, 32, 9, 6.5, M.pino); esfera(c, 51, 35, 3, 2.4, M.pino, 0.1); esfera(c, 69, 35, 3, 2.4, M.pino, 0.05);
    for (const x of [38, 80]) { c.ellipse(x + 1, 39, 4, 2, M.oro[2]).ellipse(x + 1, 38, 4, 2, M.oro[4]); cilindro(c, x, 29, 3, 9, M.crema); c.rect(x + 1, 25, 1, 4, '#ffc84a').px(x + 1, 25, '#fff3c4'); }
    for (const x of [22, 42, 62, 82]) sillaEspaldas(c, x, 66);
    // La banqueta que nadie recuerda haber comprado
    cilindro(c, 104, 80, 2, 10, M.oscura); cilindro(c, 114, 80, 2, 10, M.oscura); esfera(c, 110, 77, 8, 5.5, M.hoja, 0.22);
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
