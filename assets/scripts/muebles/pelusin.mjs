/** El Pelusín, que es el Pelusón en pequeño. Da saltitos, y en uno de cada bucle parpadea. */
import { Lienzo } from '../lienzo.mjs';
import { mini } from '../personajes/peluson.mjs';
import { animar } from './animado.mjs';

/** Altura del saltito en cada dibujo. */
const SALTO = [0, 0, 0, 1, 3, 4, 3, 1];

export const pelusin = () => ({
  pelusin: animar(new Lienzo(22, 28), (c, n) => { c.paste(mini(n === 1), 0, 4 - SALTO[n]); }),
});
