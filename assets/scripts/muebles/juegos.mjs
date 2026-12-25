/** Muebles: sala de juegos. */
import { M, cilindro, dibujo, esfera, frente, mueble, tapa } from '../volumen.mjs';

export const juegos = () => ({
  billar: dibujo(86, 60, (c) => {
    c.rect(8, 40, 70, 12, M.oscura[0]); for (const x of [6, 72]) cilindro(c, x, 42, 8, 17, M.madera);
    frente(c, 2, 36, 82, 12, M.madera); tapa(c, 1, 2, 84, 36, M.madera, 5);
    c.suave(7, 7, 72, 26, 2, M.verde[0]).suave(8, 9, 71, 24, 2, M.verde[3]).rect(8, 7, 71, 2, M.verde[1]);
    for (let x = 10; x < 77; x++) for (let y = 10; y < 32; y++) if (x + y * 1.6 < 62) c.px(x, y, (x + y) % 2 ? M.verde[4] : M.verde[3]);
    for (const [x, y] of [[7, 8], [42, 6], [78, 8], [7, 33], [42, 35], [78, 33]]) c.ellipse(x, y, 3.4, 2.8, M.oro[2]).ellipse(x, y, 2.6, 2.2, '#1a0f1c');
    for (const [x, y, m] of [[22, 17, M.oro], [27, 20, M.rojo], [22, 23, M.azul], [17, 20, M.morado], [32, 24, M.naranja], [56, 23, M.blanco]]) { c.ellipse(x + 1.5, y + 2, 2.4, 1.6, M.verde[1]); esfera(c, x, y, 2.5, 2.5, m, 0.15); }
    for (let i = 0; i < 28; i++) c.px(48 + i, 30 - Math.floor(i / 2.3), i > 20 ? M.madera[4] : M.crema[5]).px(48 + i, 31 - Math.floor(i / 2.3), i > 20 ? M.madera[1] : M.crema[2]).px(49 + i, 32 - Math.floor(i / 2.3), M.verde[1]);
  }),
  cajas_juegos: dibujo(34, 36, (c) => { const k = (x, y, w, m) => { mueble(c, x, y, w, 5, 7, m); c.rect(x + 5, y + 7, w - 10, 3, m[5]); }; k(2, 23, 30, M.azul); k(4, 15, 25, M.oro); k(3, 8, 26, M.verde); k(8, 1, 19, M.rojo); }),
});
