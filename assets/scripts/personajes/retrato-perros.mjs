/** Caras de Zuco y Siro en los diálogos. Un perro lo dice todo con las orejas, los ojos y la lengua. */
import { Lienzo } from '../lienzo.mjs';
import { pintar } from '../modelo.mjs';
import { contorno } from '../volumen.mjs';
import { CAMARA } from './camara.mjs';
import { PERROS, dePie } from './perros.mjs';

const OSCURO = '#1a1018';
const LINEA = '#1e131c';
const [LENGUA, LENGUA_O] = ['#f08a98', '#d8607a'];

const CARAS = {
  normal: { ojo: abierto, boca: cerrada },
  contento: { ojo: abierto, boca: jadeo },
  // Ojos enormes, con todo el brillo posible, y las orejas gachas
  suplicando: { gachas: true, boca: cerrada, ojo: (c, x) => c.round(x - 1, 17, 8, 9, OSCURO).rect(x, 22, 6, 3, '#7a4c34').rect(x + 1, 21, 4, 2, OSCURO).rect(x, 18, 3, 3, '#ffffff').rect(x + 4, 22, 2, 2, '#ffffff') },
  // Medio párpado y la mirada a otro lado
  disimulando: { boca: cerrada, ojo: (c, x, o) => c.round(x, 20, 6, 6, OSCURO).rect(x, 22, 3, 3, '#fffaf0').rect(x + 3, 22, 2, 3, '#7a4c34').px(x + 4, 23, OSCURO).px(x + 3, 22, '#ffffff').rect(x, 20, 6, 1, o.mancha[2]) },
  dormido: { gachas: true, boca: cerrada, globo: true, ojo: (c, x, o) => { const t = o.dientes ? '#0e060e' : '#caa07a'; c.rect(x, 22, 6, 1, t).px(x - 1, 21, t).px(x + 6, 21, t).rect(x + 1, 23, 4, 1, t); } },
};
/** Solo las que usa cada uno en el guion. */
const DE = { zuco: ['contento', 'suplicando', 'disimulando'], siro: ['contento', 'disimulando', 'dormido'] };

function abierto(c, x) {
  c.round(x, 20, 6, 6, OSCURO).rect(x + 1, 23, 4, 2, '#7a4c34').rect(x + 2, 22, 2, 2, OSCURO).rect(x + 1, 21, 2, 2, '#ffffff');
}

/** Pliegue del morro y labios caídos. */
function cerrada(c, o) {
  c.rect(21, 28, 2, 4, LINEA).rect(17, 32, 10, 1, LINEA).rect(15, 33, 2, 1, LINEA).rect(27, 33, 2, 1, LINEA);
  if (o.dientes) for (const x of [18, 20, 23, 25]) c.rect(x, 31, 1, 1, '#fffaf0');
}

/** Boca abierta de oreja a oreja, con la lengua colgando. */
function jadeo(c, o) {
  c.rect(21, 28, 2, 2, LINEA).rect(14, 29, 2, 1, LINEA).rect(28, 29, 2, 1, LINEA).rect(15, 30, 14, 2, LINEA).rect(16, 32, 12, 2, LINEA).rect(17, 34, 10, 1, LINEA);
  c.rect(17, 31, 10, 3, '#5a1626');
  c.rect(19, 32, 6, 7, LENGUA).rect(20, 39, 4, 1, LENGUA_O).rect(24, 33, 1, 6, LENGUA_O).rect(21, 32, 1, 5, LENGUA_O);
  if (o.dientes) for (const x of [17, 26]) c.rect(x, 32, 1, 2, '#fffaf0');
}

function retrato(o, cara) {
  const c = new Lienzo(44, 44);
  const e = CARAS[cara];
  const { piezas, c: centro } = dePie(o, undefined, e.gachas);
  pintar(c, piezas, 22, 25 + (centro[2] - centro[1] * 0.14) * 2.03, { ...CAMARA, altura: 8, escala: 2.05 });
  for (const i of [-1, 1]) e.ojo(c, Math.floor(22 + i * 8.8 - 3), o);
  e.boca(c, o);
  // La pompa de los que duermen a pierna suelta
  if (e.globo) c.round(24, 25, 9, 9, '#7cc4ee').round(25, 26, 7, 7, '#c4e8fa').rect(26, 27, 2, 2, '#ffffff');
  return contorno(c);
}

export const retratosPerros = () => Object.fromEntries(Object.entries(DE).flatMap(([id, caras]) => ['normal', ...caras].map((cara) => [cara === 'normal' ? id : `${id}_${cara}`, retrato(PERROS[id], cara)])));
