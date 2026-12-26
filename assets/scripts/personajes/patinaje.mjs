/**
 * Posturas de patinar, en el sitio de las siete de `posturas.mjs`: dejarse llevar y los tres momentos de cada
 * impulso, con un pie y con el otro. Usa los mismos números `src/engine/skate.ts`.
 */
/** Cuánto se echa hacia delante el cuerpo por cada píxel de alto. */
export const SALIENTE = 0.2;

/** Pies: `[x, y, z]` en píxeles, `y` hacia delante. Manos: como en `gestos.mjs`. */
const impulso = [
  // Junta los pies y se prepara
  { apoya: [-1.8, 0.8, 0], empuja: [2.6, -1.5, 0], delante: [1.45, 3.4, 0.36], detras: [1.6, -1.5, 0.45], agacha: 1 },
  // Empuja hacia fuera
  { apoya: [-1.2, 1.6, 0], empuja: [5, -4.6, 0.4], delante: [1.55, 4.2, 0.42], detras: [1.85, -2.6, 0.55], agacha: 1.4 },
  // La pierna, estirada atrás y en el aire
  { apoya: [-0.8, 1.6, 0], empuja: [5.6, -8, 3], delante: [1.6, 4.6, 0.46], detras: [2, -3.4, 0.66], agacha: 1 },
];
const reflejo = ([x, y, z]) => [-x, y, z];

export const PATINANDO = [
  { pies: [[-2.8, 1.2, 0], [2.8, -0.6, 0]], manos: { izq: [2, 1.4, 0.72], der: [2, 1.4, 0.72] }, agacha: 1.2 },
  // Delante va el brazo del lado que empuja, y detrás, el otro: hace de contrapeso.
  ...impulso.map(({ apoya, empuja, delante, detras, agacha }) => ({ pies: [apoya, empuja], manos: { izq: detras, der: delante }, agacha })),
  ...impulso.map(({ apoya, empuja, delante, detras, agacha }) => ({ pies: [reflejo(empuja), reflejo(apoya)], manos: { izq: delante, der: detras }, agacha })),
];
