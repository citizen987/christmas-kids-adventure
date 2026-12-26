/** Cara del Pelusón en los diálogos, con sus expresiones: casi todo lo dicen los ojos, que son enormes. */
import { Lienzo } from '../lienzo.mjs';
import { pintar } from '../modelo.mjs';
import { P } from '../paleta.mjs';
import { contorno } from '../volumen.mjs';
import { CAMARA } from './camara.mjs';
import { OJOS, PELO, boca, modelo } from './peluson.mjs';

const K = 1.6;
const GARGANTA = '#5a1626';
const LENGUA = '#e8788a';
const CEJA = PELO[0];
/** Centro de cada pupila; `blanco` la lleva al centro del ojo. */
const CENTROS = OJOS.map(([x, , z]) => [Math.round(22 + x * K * 0.84), Math.round(47 + 1.6 * K - z * K * 0.99)]);

const CARAS = {
  normal: { ojo: (c, x, y) => c.round(x - 2, y - 2, 5, 6, P.linea).rect(x - 1, y - 1, 2, 2, '#ffffff').px(x + 1, y + 2, '#7a6a90'), boca: (c) => boca(c, 22, 29, 2) },
  contento: { ojo: (c, x, y) => c.round(x - 3, y - 3, 7, 7, P.linea).rect(x - 2, y - 2, 3, 3, '#ffffff').rect(x + 1, y + 1, 2, 2, '#b8a8d8'), boca: abierta },
  sorprendido: { blanco: true, ojo: (c, x, y) => c.rect(x - 1, y - 1, 3, 3, P.linea).px(x - 1, y - 1, '#ffffff'), ceja: (fuera) => (fuera > 5 ? -8 : fuera > 0 ? -9 : -8), boca: (c) => c.round(18, 27, 8, 7, P.linea).round(19, 28, 6, 5, GARGANTA).rect(20, 31, 4, 1, LENGUA).px(19, 28, '#ffffff').px(24, 28, '#ffffff') },
  // Con pena: pupilas grandes que miran arriba, y las cejas levantadas por dentro
  preocupado: { ojo: (c, x, y) => c.round(x - 2, y - 3, 5, 6, P.linea).rect(x - 1, y - 2, 2, 2, '#ffffff').px(x + 1, y + 1, '#ffffff'), ceja: (fuera) => -7 + Math.floor(fuera / 2), boca: temblona, sudor: true },
  riendo: { cerrados: true, blanco: true, ojo: (c, x, y) => c.rect(x - 2, y - 2, 5, 2, P.linea).rect(x - 4, y, 2, 2, P.linea).rect(x + 3, y, 2, 2, P.linea), boca: abierta },
  // «Yo no he sido»: mira a otro lado y silba
  disimulando: { ojo: (c, x, y) => c.round(x + 1, y - 4, 4, 5, P.linea).px(x + 2, y - 3, '#ffffff').px(x + 3, y - 3, '#ffffff'), boca: (c) => c.round(23, 28, 5, 5, P.linea).rect(24, 29, 3, 3, GARGANTA).px(22, 30, P.linea), sudor: true },
};

/** Boca muy abierta, con los dos colmillos. */
function abierta(c) {
  c.rect(12, 26, 2, 2, P.linea).rect(30, 26, 2, 2, P.linea).rect(13, 28, 18, 2, P.linea).rect(14, 30, 16, 2, P.linea).rect(16, 32, 12, 2, P.linea).rect(18, 34, 8, 1, P.linea);
  c.rect(15, 29, 14, 3, GARGANTA).rect(17, 32, 10, 1, GARGANTA).rect(18, 32, 8, 2, LENGUA).rect(16, 29, 2, 2, '#ffffff').rect(26, 29, 2, 2, '#ffffff');
}

/** Boca en onda, con un colmillo fuera. */
function temblona(c) {
  for (let k = 0; k < 14; k++) c.rect(15 + k, 29 + [0, 0, 1, 2, 2, 1, 0][k % 7], 1, 2, P.linea);
  c.rect(17, 28, 2, 2, '#ffffff');
}

/** `peinado`: después de abrir su regalo. */
function retrato(cara, peinado = false) {
  const c = new Lienzo(44, 44);
  const e = CARAS[cara];
  pintar(c, modelo(0, 0, e.cerrados, peinado), 22, 47, { ...CAMARA, altura: 8, escala: K });
  CENTROS.forEach(([a, b], n) => {
    const [x, y] = e.blanco ? [a + (n ? 2 : -2), b - 2] : [a, b];
    e.ojo(c, x, y);
    if (e.ceja) for (let k = 0; k < 8; k++) c.rect(x - 4 + k + (n ? 1 : 0), y + e.ceja(n ? k : 7 - k), 1, 2, CEJA);
  });
  e.boca(c);
  if (e.sudor) c.px(37, 15, '#7cc4ee').rect(36, 16, 3, 3, '#7cc4ee').rect(36, 16, 1, 2, '#d8f2ff').px(37, 19, '#7cc4ee');
  return contorno(c);
}

/** Peinado, solo las que usa en el guion desde entonces. */
const PEINADO = ['normal', 'contento', 'riendo', 'disimulando'];
const nombre = (id, cara) => (cara === 'normal' ? id : `${id}_${cara}`);
export const retratosPeluson = () => Object.fromEntries([
  ...Object.keys(CARAS).map((cara) => [nombre('peluson', cara), retrato(cara)]),
  ...PEINADO.map((cara) => [nombre('peluson_peinado', cara), retrato(cara, true)]),
]);
