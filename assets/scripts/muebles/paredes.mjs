/** Muebles: paredes. */
import { M, cajon, cilindro, cojin, dibujo, esfera, mueble, tono } from '../volumen.mjs';
import { libro } from './piezas.mjs';

const LIBROS = [M.rojo, M.azul, M.oro, M.verde, M.morado, M.naranja];

const puerta = (izquierda) => dibujo(18, 44, (c) => {
  const x = izquierda ? 1 : 3;
  cilindro(c, x, 1, 14, 41, M.madera);
  cajon(c, x + 2, 4, 10, 15, M.madera, null); cajon(c, x + 2, 22, 10, 17, M.madera, null);
  c.rect(izquierda ? 15 : 1, 2, 2, 40, M.madera[izquierda ? 1 : 5]);
  esfera(c, izquierda ? 13 : 5, 21, 1.6, 1.6, M.oro);
});

const marco = (w, h, pinta) => dibujo(w, h, (c) => {
  c.rect(1, 1, w - 2, h - 2, M.oro[3]).rect(1, 1, w - 2, 1, M.oro[5]).rect(1, 1, 1, h - 2, M.oro[4]).rect(1, h - 2, w - 2, 1, M.oro[1]).rect(w - 2, 1, 1, h - 2, M.oro[1]);
  c.rect(3, 3, w - 6, h - 6, M.agua[4]);
  pinta(c);
  c.rect(3, 3, w - 6, 1, M.oro[0]).rect(3, 3, 1, h - 6, M.oro[0]);
});

export const paredes = (r) => {
  const lomos = (c, x, y, w, h) => { for (let i = x; i < x + w - 2; i += 3) { const a = h - Math.floor(r() * 4); if (r() > 0.1) libro(c, i, y + h - a, 3, a, LIBROS[Math.floor(r() * 6)]); } };
  return {
    cuadro: marco(18, 16, (c) => c.rect(3, 9, 12, 4, M.nieve[5]).ellipse(8, 9, 4, 2, M.nieve[4]).rect(8, 5, 2, 5, M.hoja[2]).rect(7, 7, 4, 3, M.hoja[3])),
    cuadro_perro: marco(16, 18, (c) => { c.rect(3, 3, 10, 12, M.morado[3]); esfera(c, 7.5, 10, 4, 4, M.pino); c.rect(4, 5, 2, 4, M.pino[2]).rect(10, 5, 2, 4, M.pino[2]).px(6, 9, '#21112b').px(9, 9, '#21112b').rect(7, 11, 2, 1, '#21112b'); }),
    espejo: dibujo(18, 18, (c) => { c.ellipse(8.5, 8.5, 7.5, 7.5, M.oro[3]).ellipse(8, 8, 7, 7, M.oro[4]).ellipse(8.5, 8.5, 5.5, 5.5, M.agua[3]).ellipse(9, 9.5, 5, 4.5, M.agua[4]); for (let i = 0; i < 6; i++) c.px(5 + i, 11 - i, '#ffffff').px(7 + i, 12 - i, '#ffffff'); }),
    diana: dibujo(20, 20, (c) => { esfera(c, 9.5, 9.5, 8.8, 8.8, M.oscura); c.ellipse(9.5, 9.5, 7, 7, M.crema[4]).ellipse(9.5, 9.5, 5, 5, M.verde[3]).ellipse(9.5, 9.5, 3, 3, M.crema[4]).ellipse(9.5, 9.5, 1.3, 1.3, M.rojo[3]).rect(11, 6, 5, 1, M.oro[4]).px(16, 5, M.rojo[4]).px(16, 7, M.rojo[4]); }),
    calcetines: dibujo(50, 22, (c) => {
      for (let x = 0; x < 50; x++) { const y = 2 + Math.round(Math.sin((x / 49) * Math.PI) * 3); esfera(c, x, y, 1.6, 1.6, M.hoja, (x % 3) * 0.12); if (x % 6 === 3) c.px(x, y + 1, M.oro[5]).px(x + 1, y + 1, M.rojo[4]); }
      for (const [x, m] of [[6, M.rojo], [21, M.verde], [36, M.rojo]]) { cojin(c, x, 9, 6, 9, 2, m, 2); cojin(c, x, 14, 10, 6, 3, m, 2); cojin(c, x - 1, 6, 8, 4, 1, M.blanco, 2, 0.2); }
    }, false),
    banderines: dibujo(54, 18, (c) => LIBROS.forEach((m, i) => {
      const x = 2 + i * 9; const y = 2 + Math.round(Math.sin(((x + 3) / 54) * Math.PI) * 4);
      c.rect(x, y, 9, 1, M.crema[2]);
      for (let j = 0; j < 8; j++) for (let k = Math.floor(j / 2); k < 7 - Math.floor(j / 2); k++) c.px(x + k, y + 1 + j, m[k < 3 ? 4 : k > 4 ? 2 : 3]);
    }), false),
    aplique: dibujo(18, 26, (c) => {
      cilindro(c, 7, 13, 4, 9, M.oro); c.rect(5, 21, 8, 2, M.oro[2]); cilindro(c, 5, 12, 8, 2, M.oro);
      c.ellipse(8.5, 7, 4, 6, '#ffb84a').ellipse(8.5, 8, 3, 4.5, '#ffe08a').ellipse(8.5, 9, 1.5, 3, '#fffbe6');
    }, false),
    ventana_cortina: dibujo(48, 32, (c) => {
      mueble(c, 9, 24, 30, 3, 3, M.pino);
      c.rect(10, 3, 28, 22, M.oscura[2]).rect(12, 5, 24, 18, '#86b9e2').rect(12, 5, 24, 9, '#b7ddf4').rect(12, 5, 24, 2, '#5b82b4').rect(12, 5, 2, 18, '#6a94c6');
      cojin(c, 13, 18, 22, 5, 2, M.nieve, 2, 0.2);
      c.rect(23, 5, 2, 18, M.pino[3]).rect(23, 5, 1, 18, M.pino[5]).rect(12, 13, 24, 2, M.pino[2]).rect(12, 13, 24, 1, M.pino[5]);
      for (const x0 of [2, 35]) for (let x = 0; x < 11; x++) for (let y = 3; y < 28 + (x % 4 === 1 ? 1 : 0); y++) c.px(x0 + x, y, tono(M.naranja, 0.62 + 0.3 * Math.cos((x / 11) * Math.PI * 5) - 0.12 * (y < 6), x, y, 0));
      cilindro(c, 0, 1, 48, 1, M.oro); c.rect(0, 1, 48, 1, M.oro[5]).rect(0, 2, 48, 1, M.oro[1]);
    }, false),
    ventana: dibujo(24, 20, (c) => { mueble(c, 1, 14, 22, 2, 3, M.pino); c.rect(2, 1, 20, 14, M.crema[2]).rect(4, 3, 16, 11, '#a9d6f0').rect(4, 3, 16, 2, '#5b82b4').rect(4, 3, 1, 11, '#6a94c6').rect(11, 3, 2, 11, M.crema[4]).rect(2, 1, 20, 1, M.crema[5]); cojin(c, 5, 11, 14, 3, 1, M.nieve, 1, 0.2); }, false),
    ventana_luz: dibujo(32, 26, (c) => {
      c.rect(2, 1, 28, 19, M.oscura[1]).rect(2, 1, 28, 1, M.oscura[4]).rect(4, 3, 24, 15, '#ffc65a').rect(6, 5, 20, 9, '#ffe39a').rect(4, 3, 24, 1, '#c98434').rect(4, 3, 1, 15, '#c98434');
      c.rect(15, 3, 2, 15, M.oscura[2]).rect(15, 3, 1, 15, M.oscura[4]).rect(4, 10, 24, 1, M.oscura[4]).rect(4, 11, 24, 1, M.oscura[1]);
      c.rect(1, 23, 30, 2, M.oscura[0]); cojin(c, 0, 18, 32, 6, 3, M.nieve, 2, 0.15);
    }, false),
    estante: dibujo(36, 24, (c) => { lomos(c, 4, 4, 21, 12); esfera(c, 29, 12, 3.5, 4, M.azul); mueble(c, 1, 16, 34, 3, 3, M.madera); }, false),
    tacos: dibujo(22, 28, (c) => { for (const y of [4, 21]) mueble(c, 1, y, 20, 2, 3, M.oscura); for (const x of [5, 10, 15]) { cilindro(c, x, 0, 2, 14, M.crema); cilindro(c, x, 13, 2, 13, M.madera); } }, false),
    campana: dibujo(24, 26, (c) => { cilindro(c, 7, 0, 10, 16, M.metal); for (let j = 0; j < 7; j++) cilindro(c, 5 - Math.floor(j / 2), 14 + j, 14 + Math.floor(j / 2) * 2, 1, M.metal); c.rect(1, 21, 22, 3, M.metal[3]).rect(1, 21, 22, 1, M.metal[5]).rect(1, 24, 22, 1, M.metal[0]); }, false),
    corona: dibujo(20, 22, (c) => {
      for (let t = 0; t < 6.3; t += 0.35) esfera(c, 9.5 + Math.cos(t) * 6, 9 + Math.sin(t) * 6, 2.8, 2.8, M.hoja, -0.1 - 0.12 * Math.sin(t + 0.8));
      for (const [x, y] of [[4, 6], [14, 7], [6, 14], [10, 3]]) c.rect(x, y, 2, 2, M.oro[4]);
      cojin(c, 4, 14, 6, 4, 2, M.rojo, 2); cojin(c, 10, 14, 6, 4, 2, M.rojo, 2); c.rect(7, 18, 2, 3, M.rojo[2]).rect(11, 18, 2, 3, M.rojo[2]);
    }),
    puerta_izquierda: puerta(true),
    puerta_derecha: puerta(false),
  };
};
