/** Cámara de los personajes: más baja que la de los muebles, para verles la cara y no la coronilla. */
export const CAMARA = { altura: 20, luz: [-0.46, 0.62, 0.64] };
export const GRADOS = { down: 0, up: 180, side: 90 };
const A = (CAMARA.altura * Math.PI) / 180;
export const [S, C] = [Math.sin(A), Math.cos(A)];

/** Píxel en el que cae un punto del modelo pintado con su base en `[cx, cy]`. */
export const proyectar = ([x, y, z], [cx, cy]) => [cx + x, cy + y * S - z * C];
