/** Muebles: dormitorios, menos las camas. */
import { M, cajon, cilindro, dibujo, esfera, frente, mueble } from '../volumen.mjs';
import { libro, hueco } from './piezas.mjs';

const LIBROS = [M.rojo, M.azul, M.oro, M.verde, M.morado, M.naranja];

export const dormitorios = (r) => {
  const lomos = (c, x, y, w, h) => { for (let i = x; i < x + w - 2; i += 3) { const a = h - Math.floor(r() * 4); if (r() > 0.1) libro(c, i, y + h - a, 3, a, LIBROS[Math.floor(r() * 6)]); } };
  return {
    mesilla: dibujo(18, 32, (c) => {
      mueble(c, 1, 14, 16, 6, 11, M.madera); cajon(c, 4, 22, 10, 6, M.madera);
      cilindro(c, 8, 11, 2, 5, M.oro); c.ellipse(8.5, 16, 3, 1.3, M.oro[2]);
      for (let j = 0; j < 9; j++) cilindro(c, 5 - Math.floor(j / 3), 2 + j, 8 + Math.floor(j / 3) * 2, 1, ['#d08a30', '#f0b850', '#ffd070', '#ffe08a', '#ffefb0', '#fffbe0']);
    }),
    armario: dibujo(34, 50, (c) => {
      mueble(c, 1, 1, 32, 7, 40, M.madera);
      cajon(c, 3, 11, 13, 25, M.madera, 9, 12); cajon(c, 18, 11, 13, 25, M.madera, 2, 12); cajon(c, 3, 38, 28, 7, M.madera);
    }),
    estanteria: dibujo(34, 50, (c) => {
      mueble(c, 1, 1, 32, 7, 40, M.madera);
      for (const y of [11, 23, 35]) { hueco(c, 4, y, 26, 10, M.oscura); lomos(c, 6, y + 1, 22, 9); }
      esfera(c, 26, 8, 3, 3, M.rojo); esfera(c, 7, 4, 3.5, 3.5, M.azul);
    }),
    juguetes: dibujo(36, 34, (c) => {
      esfera(c, 9, 11, 6, 6, M.oro); c.rect(4, 11, 11, 2, M.rojo[3]);
      esfera(c, 27, 6, 1.8, 1.8, M.pino); esfera(c, 21, 6, 1.8, 1.8, M.pino); esfera(c, 24, 14, 5, 5, M.pino); esfera(c, 24, 9, 4.5, 4.2, M.pino, 0.08);
      c.px(22, 8, '#21112b').px(26, 8, '#21112b').rect(23, 10, 2, 1, '#21112b');
      frente(c, 2, 17, 32, 16, M.rojo); c.rect(1, 15, 34, 2, M.rojo[5]).rect(1, 17, 34, 1, M.rojo[0]); cajon(c, 12, 21, 12, 8, M.oro, null);
    }),
    puf: dibujo(28, 24, (c) => { esfera(c, 13.5, 13, 12.5, 9.5, M.morado); c.ellipse(13, 7, 5, 2, M.morado[5]).px(13, 7, M.morado[1]); for (const x of [6, 21]) for (let y = 9; y < 19; y++) c.px(x + (x < 13 ? -1 : 1) * Math.round((y - 9) / 6), y, M.morado[1]); }),
    maletas: dibujo(32, 40, (c) => {
      const maleta = (x, y, w, h, m) => { mueble(c, x, y, w, 5, h, m); for (const i of [5, w - 8]) c.rect(x + i, y, 3, h + 4, M.oro[3]).rect(x + i, y, 1, h + 4, M.oro[5]); };
      maleta(2, 20, 28, 14, M.azul); maleta(5, 6, 22, 11, M.cuero); c.rect(13, 3, 6, 1, M.oscura[2]).rect(12, 4, 1, 3, M.oscura[2]).rect(19, 4, 1, 3, M.oscura[2]);
    }),
  };
};
