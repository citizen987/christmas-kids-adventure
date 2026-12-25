/** Muebles: dormitorios. */
import { M, cajon, cilindro, cojin, dibujo, esfera, frente, mueble, tono } from '../volumen.mjs';
import { libro, hueco } from './piezas.mjs';

const cama = (manta, dibujito, almohadas = 2) => dibujo(52, 58, (c) => {
  // Cabecero, colchón que cae hasta el suelo y pies
  cojin(c, 1, 1, 50, 22, 8, M.madera, 3).rect(6, 7, 40, 1, M.madera[1]).rect(6, 8, 40, 1, M.madera[5]);
  cojin(c, 2, 12, 48, 44, 5, M.blanco, 4);
  const w = 44 / almohadas;
  for (let i = 0; i < almohadas; i++) { c.suave(5 + i * w, 16, w - 1, 11, 4, M.blanco[2]); cojin(c, 4 + i * w, 13, w - 1, 11, 4, M.blanco, 4, 0.22); }
  cojin(c, 1, 27, 50, 26, 5, manta, 5);
  for (let x = 2; x < 50; x++) { const o = Math.round(Math.sin(x / 4)); c.rect(x, 26 + o, 1, 4, M.blanco[x % 9 < 2 ? 3 : 5]).px(x, 30 + o, manta[1]); }
  for (let y = 34; y < 45; y += 5) for (let x = 7 + (y % 2) * 4; x < 46; x += 8) c.rect(x, y, 2, 2, dibujito);
  // Pliegues y caída de la manta por delante
  for (const x of [14, 27, 39]) for (let y = 36; y < 53; y++) if ((y + x) % 3) c.px(x + Math.round((y - 36) / 7), y, manta[2]);
  c.rect(2, 47, 48, 1, manta[5]);
  for (let y = 48; y < 54; y++) for (let x = 2; x < 50; x++) c.px(x, y, tono(manta, 0.42 - (x % 9 < 2 ? 0.2 : 0) - (y - 48) * 0.03, x, y));
  cilindro(c, 2, 53, 4, 4, M.oscura); cilindro(c, 46, 53, 4, 4, M.oscura);
});

const LIBROS = [M.rojo, M.azul, M.oro, M.verde, M.morado, M.naranja];

export const dormitorios = (r) => {
  const lomos = (c, x, y, w, h) => { for (let i = x; i < x + w - 2; i += 3) { const a = h - Math.floor(r() * 4); if (r() > 0.1) libro(c, i, y + h - a, 3, a, LIBROS[Math.floor(r() * 6)]); } };
  return {
    cama_doble: cama(M.azul, M.blanco[5]),
    cama_abuelos: cama(M.morado, M.oro[4]),
    cama_tios: cama(M.naranja, M.oro[5]),
    litera: dibujo(50, 76, (c) => {
      const piso = (y, m) => {
        cojin(c, 3, y, 44, 24, 3, M.blanco, 3); cojin(c, 5, y + 3, 11, 15, 4, M.blanco, 4, 0.25); cojin(c, 18, y, 29, 23, 3, m, 4);
        for (let j = y + 5; j < y + 18; j += 6) for (let i = 22 + (j % 2) * 3; i < 42; i += 7) c.rect(i, j, 2, 2, M.oro[4]);
        frente(c, 2, y + 23, 46, 7, M.pino); c.rect(2, y + 22, 46, 1, M.pino[5]);
      };
      c.rect(4, 34, 42, 38, M.oscura[0]);
      piso(43, M.azul);
      c.rect(4, 38, 42, 7, M.oscura[0]);
      piso(8, M.rosa);
      for (const x of [1, 45]) { cilindro(c, x, 3, 4, 71, M.madera); esfera(c, x + 1.5, 3, 2.4, 2.4, M.madera, 0.15); }
      for (const x of [31, 41]) cilindro(c, x, 32, 2, 42, M.clara);
      for (let y = 38; y < 72; y += 7) c.rect(33, y, 8, 1, M.clara[5]).rect(33, y + 1, 8, 1, M.clara[2]).rect(33, y + 2, 8, 1, M.oscura[0]);
    }),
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
