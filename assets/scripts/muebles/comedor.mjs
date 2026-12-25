/** Muebles: la mesa del comedor, puesta para la comida, y sus once asientos. Van aparte para que alguien se siente entre medias. */
import { girar, retrato } from '../modelo.mjs';
import { M, cilindro, cojin, dibujo, esfera, tono } from '../volumen.mjs';
import { animar, llama } from './animado.mjs';
import { banqueta, silla } from './asientos.mjs';

const plato = (c, x, y) => c.ellipse(x + 1, y + 1.5, 6, 4, M.blanco[2]).ellipse(x, y, 6, 4, M.verde[3]).ellipse(x, y, 5, 3.2, M.blanco[5]).ellipse(x, y, 3.2, 1.9, M.blanco[2]).ellipse(x, y + 0.4, 2.8, 1.4, M.blanco[4]);

/** Mantel, con la caída por delante en pliegues. `x, y` es la esquina de la mesa. */
const mantel = (c, x, y) => {
  for (let i = 1; i < 100; i++) {
    const pliegue = Math.sin((x + i) / 3.2);
    for (let j = 34; j < 51 + Math.round(1.3 * pliegue); j++) c.px(x + i, y + j, tono(M.blanco, 0.6 + 0.25 * pliegue - (j - 34) * 0.012, x + i, y + j, 0.3));
  }
  cojin(c, x, y, 101, 38, 9, M.blanco, 3, 0.2);
  c.rect(x + 3, y + 15, 95, 9, M.rojo[3]).rect(x + 3, y + 15, 95, 1, M.rojo[5]).rect(x + 3, y + 23, 95, 1, M.rojo[1]);
  for (let i = 7; i < 97; i += 8) c.rect(x + i, y + 19, 2, 1, M.oro[4]);
};

const cena = (c, x, y) => {
  for (const i of [18, 38, 58, 78]) for (const j of [7, 31]) { plato(c, x + i, y + j); c.rect(x + i + 7, y + j - 2, 1, 4, M.metal[2]); }
  plato(c, x + 9, y + 19); plato(c, x + 91, y + 19);
  c.ellipse(x + 50, y + 22, 12, 5, M.rojo[1]).ellipse(x + 49, y + 20, 12, 5.5, M.metal[4]).ellipse(x + 49, y + 19.5, 9.5, 4, M.metal[2]);
  esfera(c, x + 49, y + 14, 9, 6.5, M.pino); esfera(c, x + 40, y + 17, 3, 2.4, M.pino, 0.1); esfera(c, x + 58, y + 17, 3, 2.4, M.pino, 0.05);
  for (const i of [27, 69]) { c.ellipse(x + i + 1, y + 21, 4, 2, M.oro[2]).ellipse(x + i + 1, y + 20, 4, 2, M.oro[4]); cilindro(c, x + i, y + 11, 3, 9, M.crema); }
};

const asiento = (piezas, grados = 0) => retrato(30, 42, girar(piezas, grados), 10);

export const comedor = () => ({
  mesa_comedor: animar(dibujo(105, 56, (c) => {
    c.rect(11, 43, 84, 12, M.oscura[0]);
    mantel(c, 2, 1); cena(c, 2, 1);
  }), (c, n, a) => { llama(c, 30, 11, a); llama(c, 72, 11, a, 2); }),
  silla: asiento(silla()),
  silla_torcida: asiento(silla(), -9),
  silla_derecha: asiento(silla(), 90),
  silla_izquierda: asiento(silla(), -90),
  silla_espalda: asiento(silla(), 180),
  // La que nadie recuerda haber comprado
  banqueta: asiento(banqueta),
});
