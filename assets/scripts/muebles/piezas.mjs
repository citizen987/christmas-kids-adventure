/** Piezas que usan muebles de varias estancias. */
import { M, esfera } from '../volumen.mjs';

export const libro = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[3]).rect(x, y, 1, h, m[5]).rect(x + w - 1, y, 1, h, m[1]);

/** Hueco oscuro de una estantería, con sombra arriba y a la izquierda. */
export const hueco = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[1]).rect(x, y, w, 2, m[0]).rect(x, y, 1, h, m[0]).rect(x, y + h, w, 1, m[5]);

export const fuego = (c, x, y, k = 1) => {
  esfera(c, x, y, 7 * k, 6 * k, M.rojo, 0.2);
  c.ellipse(x, y + 1, 5 * k, 5 * k, '#f0803a').ellipse(x, y + 2, 3 * k, 4 * k, '#ffc84a').ellipse(x, y + 3, 1.5 * k, 2 * k, '#fff3c4');
  for (const [dx, h, col] of [[-4, 5, '#c43a40'], [-2, 8, '#f0803a'], [1, 6, '#ffc84a'], [3, 8, '#f0803a'], [5, 4, '#c43a40']]) c.rect(x + dx * k, y - 5 * k - h * 0.5, 1, h, col);
};
