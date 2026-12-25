/** Muebles: suelo. */
import { M, cojin, dibujo, esfera, mueble } from '../volumen.mjs';

const alfombra = (w, h, m, cenefa, claro) => dibujo(w, h, (c) => {
  for (let y = 2; y < h - 2; y += 2) c.rect(0, y, w, 1, M.crema[y % 4 ? 4 : 3]);
  c.suave(2, 0, w - 4, h, 3, cenefa[1]).suave(2, 0, w - 4, h - 1, 3, cenefa[2]).suave(4, 2, w - 8, h - 5, 2, claro[2]).suave(5, 3, w - 10, h - 7, 2, m[3]);
  for (let y = 4; y < h - 5; y++) for (let x = 6; x < w - 6; x++) if ((x + y) % 4 === 0 && (x * 3 + y) % 5 < 2) c.px(x, y, m[2]);
  for (let x = 8; x < w - 8; x += 6) c.rect(x, 5, 3, 1, claro[4]).rect(x, h - 8, 3, 1, claro[3]);
  const [cx, cy] = [w / 2 - 0.5, h / 2 - 1];
  c.ellipse(cx, cy, w * 0.23, h * 0.27, claro[2]).ellipse(cx, cy, w * 0.21, h * 0.23, cenefa[2]).ellipse(cx, cy, w * 0.12, h * 0.13, claro[3]).ellipse(cx, cy, w * 0.07, h * 0.07, m[3]);
}, false);

export const suelo = () => ({
  alfombra_grande: alfombra(112, 66, M.cuero, M.cuero, M.mostaza),
  alfombra_comedor: alfombra(132, 84, M.verde, M.verde, M.mostaza),
  alfombra_oro: alfombra(72, 38, M.mostaza, M.naranja, M.crema),
  alfombra_persa: alfombra(56, 32, M.cuero, M.cuero, M.mostaza),
  alfombra_juegos: dibujo(64, 38, (c) => {
    c.suave(0, 0, 64, 38, 5, '#256a68').suave(1, 1, 62, 35, 5, '#4aa79a').suave(1, 1, 62, 1, 0, '#7fd0b8');
    for (let t = 0; t < 6.3; t += 0.01) c.ellipse(31 + Math.cos(t) * 23, 18 + Math.sin(t) * 11, 3, 3, '#e6d9a8');
    for (let t = 0; t < 6.3; t += 0.25) c.px(31 + Math.cos(t) * 23, 18 + Math.sin(t) * 11, '#a08e6c');
    mueble(c, 26, 13, 10, 4, 7, M.rojo); c.rect(30, 20, 3, 4, M.oro[4]); esfera(c, 41, 18, 3, 3, M.hoja, 0.2); esfera(c, 20, 19, 3, 3, M.hoja, 0.2);
    cojin(c, 50, 14, 8, 5, 2, M.azul, 2); cojin(c, 12, 7, 8, 5, 2, M.oro, 2);
  }, false),
  alfombrilla: dibujo(32, 20, (c) => c.ellipse(15.5, 10.5, 15, 9, M.azul[2]).ellipse(15.5, 9.5, 15, 9, M.azul[4]).ellipse(15.5, 9.5, 12, 7, M.agua[5]).ellipse(15.5, 9.5, 6, 3.4, M.azul[4]), false),
  // La nota del Pelusón, con su pelusa.
  nota: dibujo(22, 18, (c) => {
    esfera(c, 4, 13, 3, 2.4, M.hoja, 0.25); esfera(c, 17.5, 4.5, 2.4, 2, M.hoja, 0.25);
    c.rect(4, 3, 13, 12, M.crema[4]).rect(4, 3, 13, 1, M.crema[5]).rect(4, 14, 13, 1, M.crema[2]).rect(16, 4, 1, 11, M.crema[3]).rect(14, 3, 3, 1, M.crema[2]).px(16, 4, M.crema[1]);
    for (const [y, w] of [[6, 8], [8, 9], [10, 6]]) c.rect(6, y, w, 1, M.morado[1]);
    c.rect(12, 12, 2, 1, M.hoja[3]);
    esfera(c, 6, 15, 2.2, 1.6, M.hoja, 0.35); c.px(1, 9, M.hoja[4]).px(19, 9, M.hoja[4]).px(20, 13, M.hoja[3]);
  }),
  pelota: dibujo(12, 12, (c) => esfera(c, 5.5, 5.5, 4.6, 4.6, M.oro).rect(2, 5, 8, 1, M.rojo[4]).rect(3, 6, 7, 1, M.rojo[2])),
});
