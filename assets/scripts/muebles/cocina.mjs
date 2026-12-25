/** Muebles: cocina y recibidor. */
import { M, cajon, cilindro, cojin, dibujo, esfera, frente, mueble, tapa } from '../volumen.mjs';

/** Encimera de cocina: piedra arriba, puertas abajo. */
const encimera = (pinta) => dibujo(16, 34, (c) => {
  frente(c, 0, 16, 16, 17, M.verde);
  for (let j = 7; j < 16; j++) for (let x = 0; x < 16; x++) c.px(x, j, M.crema[j === 15 ? 5 : (x * 5 + j * 3) % 11 === 0 ? 3 : 4]);
  c.rect(0, 16, 16, 1, M.verde[0]).rect(0, 31, 16, 2, M.carbon[2]);
  pinta(c);
}, false);

const armarios = (c) => { cajon(c, 1, 18, 7, 12, M.verde, 4); cajon(c, 8, 18, 7, 12, M.verde, 1); };

export const cocina = () => ({
  nevera: dibujo(22, 52, (c) => { mueble(c, 1, 2, 20, 6, 43, M.blanco); c.rect(2, 23, 18, 1, M.blanco[0]).rect(2, 24, 18, 1, M.blanco[5]); for (const [y, h] of [[12, 8], [27, 11]]) cilindro(c, 16, y, 2, h, M.metal); esfera(c, 7, 14, 2, 2, M.oro); c.rect(5, 28, 6, 7, M.crema[5]).rect(6, 30, 3, 3, M.rojo[4]).rect(5, 28, 6, 1, M.rojo[3]); }),
  encimera: encimera((c) => { armarios(c); cilindro(c, 4, 3, 8, 8, M.rojo); c.ellipse(7.5, 3, 4, 1.5, M.crema[5]).ellipse(7.5, 11.5, 5, 1, M.crema[2]); }),
  encimera_tarta: encimera((c) => { armarios(c); c.ellipse(7.5, 11, 7, 2.6, M.crema[1]).ellipse(7.5, 10, 7, 2.6, M.metal[5]); cilindro(c, 2, 5, 12, 5, M.oscura); c.ellipse(7.5, 5, 6, 2.2, M.rosa[5]); for (const x of [4, 7, 10]) c.rect(x, 3, 2, 2, M.rojo[4]); }),
  horno: encimera((c) => { frente(c, 0, 16, 16, 17, M.metal); c.rect(1, 21, 14, 9, M.carbon[1]).rect(3, 23, 10, 5, '#f0803a').rect(3, 26, 10, 2, '#ffc84a').rect(2, 19, 12, 1, M.metal[5]).rect(3, 17, 2, 1, M.rojo[4]).rect(11, 17, 2, 1, M.rojo[4]).rect(0, 7, 16, 8, M.carbon[3]).rect(0, 15, 16, 1, M.metal[5]).ellipse(7.5, 12, 5, 2, M.rojo[4]); cilindro(c, 3, 3, 9, 8, M.azul); c.ellipse(7.5, 3, 4.6, 1.6, M.azul[5]).ellipse(7.5, 3.2, 3.4, 1, M.naranja[4]).rect(12, 5, 3, 1, M.carbon[2]); }),
  fregadero: encimera((c) => { armarios(c); c.suave(2, 8, 12, 6, 2, M.metal[1]).suave(3, 10, 11, 4, 2, M.agua[3]).rect(4, 11, 5, 1, M.agua[5]); cilindro(c, 7, 2, 2, 7, M.metal); c.rect(7, 2, 5, 1, M.metal[5]).rect(11, 3, 1, 2, M.metal[2]); }),
  isla_cocina: dibujo(64, 44, (c) => {
    mueble(c, 1, 5, 62, 16, 22, M.pino); tapa(c, 0, 4, 64, 17, M.clara, 2); for (const x of [5, 24, 43]) cajon(c, x, 25, 16, 14, M.pino);
    c.ellipse(13, 13, 7, 4, M.clara[1]).ellipse(12, 12, 7, 4, M.blanco[5]).ellipse(12, 12, 4.5, 2.2, M.blanco[2]); cilindro(c, 25, 2, 9, 11, M.azul); c.ellipse(29, 2.5, 4.4, 1.8, M.crema[5]).rect(25, 6, 9, 2, M.blanco[5]);
  }),
  barril: dibujo(22, 32, (c) => { esfera(c, 10.5, 18, 9.6, 14, M.madera); cilindro(c, 2, 8, 18, 20, M.madera); for (const x of [6, 10, 14]) c.rect(x, 7, 1, 22, M.madera[1]); for (const y of [11, 23]) { cilindro(c, 1, y, 20, 3, M.metal); c.rect(1, y + 3, 20, 1, M.madera[0]); } c.ellipse(10.5, 6, 8.5, 3.4, M.madera[1]).ellipse(10.5, 5.5, 7.5, 2.7, M.clara[4]); }),
  perchero: dibujo(26, 50, (c) => { esfera(c, 12.5, 46, 8, 3, M.oscura); cilindro(c, 12, 2, 3, 44, M.madera); c.rect(4, 6, 18, 2, M.madera[4]); cojin(c, 1, 8, 11, 24, 4, M.rojo, 4); c.rect(6, 12, 1, 18, M.rojo[1]); cojin(c, 14, 8, 11, 21, 4, M.azul, 4); c.rect(19, 12, 1, 15, M.azul[1]); cojin(c, 8, 9, 4, 18, 2, M.oro, 2); esfera(c, 13, 4, 6, 3.4, M.verde); }),
});
