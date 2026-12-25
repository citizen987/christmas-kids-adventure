/** Piezas que usan muebles de varias estancias. */
export const libro = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[3]).rect(x, y, 1, h, m[5]).rect(x + w - 1, y, 1, h, m[1]);

/** Hueco oscuro de una estantería, con sombra arriba y a la izquierda. */
export const hueco = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[1]).rect(x, y, w, 2, m[0]).rect(x, y, 1, h, m[0]).rect(x, y + h, w, 1, m[5]);
