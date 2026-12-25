/** Adornos sueltos de los menús: lacre, acebo, bola, guirnalda y cadenas. */
import { M, cilindro, contorno, cojin, dibujo, esfera, tono } from '../volumen.mjs';
import { PAPEL } from './marcos.mjs';

/** Hoja de acebo con sus puntas y su nervio (`+`). `s` la refleja. */
const hoja = (c, x, y, s) => {
  ['.#...#......', '.##.###..#..', '..########..', '###++#######', '.####+++###.', '..#####++++.', '.###.#####..', '.#....##.#..'].forEach((f, j) => [...f].forEach((p, i) => {
    if (p !== '.') c.px(x + i * s, y + j, p === '+' ? M.hoja[5] : j < 3 ? M.hoja[4] : j < 5 ? M.hoja[3] : M.hoja[2]);
  }));
};

const LUCES = [M.rojo, M.oro, M.azul, M.naranja];

export const adornos = () => ({
  acebo: dibujo(30, 16, (c) => {
    hoja(c, 1, 1, 1); hoja(c, 28, 1, -1);
    for (const [x, y] of [[12, 7], [17.5, 7], [14.7, 11.5]]) { esfera(c, x, y, 2.7, 2.7, M.rojo, 0.05); c.px(x - 1, y - 1, '#ffe3d0'); }
  }),

  /** Lacre de borde irregular con un abeto en relieve. */
  lacre: dibujo(26, 26, (c) => {
    for (let y = 1; y < 25; y++) for (let x = 1; x < 25; x++) {
      const [i, j] = [x - 12.5, y - 12.5];
      const a = Math.atan2(j, i);
      const n = Math.hypot(i, j) / (10.6 + 0.7 * Math.sin(a * 3 + 1) + 0.6 * Math.sin(a * 5));
      if (n > 1) continue;
      const luz = -(i + j) / (Math.hypot(i, j) * 1.42 || 1);
      const v = n > 0.92 ? 0.45 + luz * 0.3 : n > 0.78 ? 0.68 + luz * 0.28 : n > 0.68 ? 0.45 - luz * 0.35 : 0.6;
      c.px(x, y, tono(M.rojo, v, x, y, 0));
    }
    c.sprite(9, 7, ['...#...', '..##+..', '..##+..', '.###++.', '..##+..', '.###++.', '####+++', '...#...', '...+...'], { '#': M.rojo[5], '+': M.rojo[4] });
  }),

  /** Bola del árbol con el signo de pausa. */
  bola: dibujo(30, 36, (c) => {
    c.rect(13, 1, 4, 1, M.oro[4]).rect(12, 2, 1, 3, M.oro[4]).rect(17, 2, 1, 3, M.oro[2]);
    cilindro(c, 11, 5, 8, 4, M.oro);
    esfera(c, 14.5, 21.5, 13.4, 13.2, M.rojo, 0.05);
    for (const x of [10, 16]) c.rect(x, 16, 4, 12, M.rojo[1]).rect(x, 15, 4, 12, PAPEL[4]).rect(x + 3, 15, 1, 12, PAPEL[2]);
    c.rect(6, 13, 2, 3, '#ffe3d0').rect(8, 11, 2, 2, '#ffe3d0');
  }),

  /** Tira que se repite, con dos fotogramas: en cada uno brillan unas bombillas. */
  guirnalda: (() => {
    const c = dibujo(96, 56, (l) => {
      for (const f of [0, 1]) {
        const y0 = f * 28;
        const curva = (x) => y0 + 3 + Math.round(9 * Math.sin(((x + 0.5) / 96) * Math.PI));
        for (let x = 0; x < 96; x++) { const y = curva(x); for (let j = -2; j <= 2; j++) if (Math.abs(j) < 2 || (x * 7 + j) % 3 === 0) l.px(x, y + j, M.hoja[j < 0 ? ((x + j) % 3 ? 3 : 4) : j ? 1 : (x % 4 ? 2 : 3)]); }
        for (let k = 0; k < 8; k++) {
          const x = 6 + k * 12;
          const y = curva(x) + 3;
          const m = LUCES[k % 4];
          const viva = k % 2 === f;
          l.rect(x - 1, y, 3, 1, M.oro[1]);
          l.rect(x - 1, y + 1, 3, 3, viva ? m[4] : m[2]).px(x, y + 4, viva ? m[4] : m[2]).px(x - 1, y + 1, viva ? '#fffbe0' : m[3]).px(x, y + 2, viva ? '#fff3c4' : m[2]);
        }
      }
    }, false);
    return contorno(c);
  })(),

  /** Eslabones de los que cuelgan el cartel y la bola. */
  cadena: dibujo(5, 6, (c) => c.rect(1, 0, 3, 1, M.oro[4]).rect(1, 1, 1, 3, M.oro[4]).rect(3, 1, 1, 3, M.oro[1]).rect(1, 3, 3, 1, M.oro[2]).rect(2, 4, 1, 2, M.oro[3]), false),

  /** Ojal de la etiqueta, con su cordel. */
  ojal: dibujo(12, 12, (c) => { esfera(c, 5.5, 5.5, 4, 4, M.rojo); c.ellipse(5.5, 5.5, 1.6, 1.6, '#2b1526'); }),

  /** Marcapáginas de tela que asoma del libro. */
  marcapaginas: dibujo(14, 34, (c) => {
    cojin(c, 1, -3, 12, 36, 2, M.verde, 3);
    for (let x = 0; x < 14; x++) for (let j = 27 + Math.round(Math.abs(x - 6.5)); j < 34; j++) c.data[(j * 14 + x) * 4 + 3] = 0;
    c.rect(4, 0, 1, 25, M.oro[4]).rect(9, 0, 1, 25, M.oro[2]);
  }),

  estrella: dibujo(15, 15, (c) => c.sprite(1, 1, ['......#......', '.....##+.....', '.....##+.....', '#######++++++', '.######+++++.', '..#####++++..', '...####+++...', '..#####++++..', '..###...+++..', '.##.......++.', '.#.........+.'], { '#': M.oro[5], '+': M.oro[3] })),
});
