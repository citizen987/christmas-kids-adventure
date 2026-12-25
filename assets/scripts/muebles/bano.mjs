/** Muebles: baño. */
import { M, cilindro, cojin, dibujo, esfera, mueble } from '../volumen.mjs';

export const bano = () => ({
  banera: dibujo(52, 38, (c) => {
    for (const x of [8, 40]) cilindro(c, x, 32, 4, 5, M.oro);
    cojin(c, 1, 12, 50, 23, 9, M.blanco, 6); c.suave(1, 6, 50, 20, 9, M.blanco[5]).suave(4, 8, 44, 15, 7, M.blanco[1]).suave(5, 11, 42, 12, 6, M.agua[3]);
    for (const [x, y, k] of [[13, 14, 5], [20, 11, 4], [27, 14, 5], [35, 12, 4], [41, 15, 4], [21, 18, 4]]) esfera(c, x, y, k, k * 0.8, M.blanco, 0.22);
    esfera(c, 30, 8, 4, 3.4, M.oro, 0.1); esfera(c, 32, 4, 2.6, 2.6, M.oro, 0.15); c.rect(34, 4, 3, 1, M.naranja[3]).px(32, 3, '#21112b');
    cilindro(c, 5, 1, 2, 9, M.metal); c.rect(5, 1, 8, 2, M.metal[4]).rect(5, 2, 8, 1, M.metal[2]).rect(11, 3, 2, 2, M.metal[2]);
  }),
  lavabo: dibujo(22, 34, (c) => { cilindro(c, 7, 18, 8, 15, M.blanco); cojin(c, 1, 9, 20, 13, 5, M.blanco, 4); c.suave(1, 8, 20, 10, 4, M.blanco[5]).suave(4, 10, 14, 6, 3, M.blanco[1]).suave(5, 12, 12, 4, 2, M.agua[3]); cilindro(c, 10, 4, 2, 7, M.metal); c.rect(8, 4, 6, 1, M.metal[5]); }),
  vater: dibujo(22, 34, (c) => { mueble(c, 3, 1, 16, 4, 10, M.blanco); esfera(c, 15, 3, 1.5, 1.2, M.oro); cilindro(c, 6, 24, 10, 9, M.blanco); esfera(c, 10.5, 21, 9, 7, M.blanco); c.ellipse(10.5, 19, 8.6, 5.6, M.blanco[5]).ellipse(10.5, 19, 6, 3.6, M.blanco[1]).ellipse(10.5, 20, 5, 2.6, M.agua[3]); }),
});
