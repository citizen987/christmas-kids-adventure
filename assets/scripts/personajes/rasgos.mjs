/** Ojos, cejas, gafas y boca de los retratos, con sus expresiones. En pequeño se leen por la suma: cejas, ojos y boca cambian a la vez. */
import { P } from '../paleta.mjs';
import { mezcla } from '../volumen.mjs';
import { PIEL } from './cabeza.mjs';

const BLANCO = '#fffaf2';
const GARGANTA = '#5a1e34';
const LENGUA = '#e8727a';
const SUDOR = ['#d8f2ff', '#7cc4ee'];

/**
 * `cejas`: cuánto suben. `pena`: se levantan por dentro. `ojos` y `boca`, sus dibujos, más abajo.
 * `rubor`: cuánto se encienden las mejillas. Los nombres son los que se escriben en `data/guion/`.
 */
const NORMAL = { cejas: 0, ojos: abiertos, boca: sonrisa, rubor: 0 };
export const CARAS = {
  contento: { cejas: 2, ojos: brillantes, boca: alegre, rubor: 0.25 },
  sorprendido: { cejas: 2, ojos: redondos, boca: redonda, rubor: 0 },
  preocupado: { cejas: 1, pena: true, ojos: caidos, boca: torcida, rubor: 0, sudor: true },
  riendo: { cejas: 1, ojos: cerrados, boca: carcajada, rubor: 0.3 },
};

/** `y` es la línea de los ojos. */
export function rasgos(c, o, cx, y, cara) {
  const e = CARAS[cara] ?? NORMAL;
  const d = o.nino ? 6 : 5.5; // Del centro de la cara al de cada ojo
  for (const i of [-1, 1]) {
    const x = Math.round(cx + i * d - 2.5);
    e.ojos(c, o, x, y, i);
    // Subidas caen sobre el flequillo: más oscuras, para que se vean.
    ceja(c, o, x, y - (o.gafas ? (e.pena ? 8 : 7) : 6) - e.cejas, i, e.pena, e.cejas && !o.barba ? mezcla(o.cejas, P.linea, 0.55) : o.cejas);
    if (o.gafas) gafa(c, o, x, y, i);
  }
  if (o.gafas) c.rect(cx - 1, y - 2, 2, 1, o.gafas);
  c.rect(cx - 1, y + 5, 3, 1, PIEL[2]).px(cx - 2, y + 4, PIEL[2]);
  if (!o.barba) for (const i of [-1, 1]) c.rect(Math.round(cx + i * 9 - 1.5), y + 4, 3, 2, mezcla(PIEL[3], '#e8606a', (o.nino ? 0.4 : 0.26) + e.rubor));
  e.boca(c, cx, y + 8, o.labios ?? (o.barba ? '#a84a50' : '#b8444e'), o);
  if (e.sudor) c.px(cx + 12, y - 6, SUDOR[1]).rect(cx + 11, y - 5, 3, 2, SUDOR[1]).rect(cx + 11, y - 5, 1, 2, SUDOR[0]).px(cx + 12, y - 3, SUDOR[1]);
}

/** Un poco arqueada; con pena, sube hacia el centro de la cara. */
function ceja(c, o, x, y, i, pena, color) {
  for (let k = 0; k < 6; k++) {
    const fuera = i < 0 ? 5 - k : k;
    const X = x - (i < 0 ? 1 : 0) + k;
    const baja = pena ? Math.floor(fuera * 0.7) : fuera === 5 ? 2 : fuera === 4 ? 1 : 0;
    c.px(X, y + baja, color);
    if ((o.barba || pena) && fuera < 4) c.px(X, y + baja + 1, color);
  }
}

function gafa(c, o, x, y, i) {
  const [gx, gy, gw, gh] = [x - 2, y - 4, 9, 8];
  for (let k = 1; k < gw - 1; k++) c.px(gx + k, gy, o.gafas).px(gx + k, gy + gh - 1, o.gafas);
  for (let k = 1; k < gh - 1; k++) c.px(gx, gy + k, o.gafas).px(gx + gw - 1, gy + k, o.gafas);
  c.rect(i < 0 ? gx - 3 : gx + gw, gy + 2, 3, 1, o.gafas);
  c.px(gx + 1, gy + 2, '#ffffff').px(gx + 1, gy + 1, '#ffffff');
}

// — Ojos: `x` es su borde izquierdo —

/** Blanco, iris con brillo y párpado. */
function abiertos(c, o, x, y, i) {
  const alto = o.nino ? 5 : 4;
  c.round(x, y - 2, 5, alto, BLANCO);
  c.rect(x + 1, y - 2, 3, alto, o.ojos).rect(x + 2, y - 1, 1, alto - 2, P.linea).px(x + 1, y - 2, '#ffffff');
  c.rect(x + 1, y - 3, 3, 1, P.linea).px(x, y - 2, P.linea).px(x + 4, y - 2, P.linea);
  if (o.pestanas) c.px(i < 0 ? x - 1 : x + 5, y - 3, P.linea);
}

/** Con un segundo brillo. */
function brillantes(c, o, x, y, i) {
  abiertos(c, o, x, y, i);
  c.px(x + 3, y + (o.nino ? 1 : 0), '#ffffff').px(x + 2, y - 2, '#ffffff');
}

/** El párpado baja hacia fuera. */
function caidos(c, o, x, y, i) {
  abiertos(c, o, x, y, i);
  const fuera = i < 0 ? x : x + 4;
  c.px(fuera, y - 1, P.linea).px(fuera - i, y - 2, P.linea).px(i < 0 ? x + 3 : x + 1, y - 2, '#ffffff');
}

/** De par en par: se ve blanco alrededor de todo el iris. */
function redondos(c, o, x, y, i) {
  const alto = o.nino ? 7 : 6;
  c.round(x, y - 3, 5, alto, BLANCO);
  c.rect(x + 1, y - 1, 3, 3, o.ojos).px(x + 2, y, P.linea).px(x + 1, y - 1, '#ffffff');
  if (!o.gafas) c.rect(x + 1, y - 4, 3, 1, P.linea).px(x, y - 3, P.linea).px(x + 4, y - 3, P.linea);
  if (o.pestanas) c.px(i < 0 ? x - 1 : x + 5, y - 4, P.linea);
}

/** Apretados de la risa: dos arcos. */
function cerrados(c, o, x, y) {
  c.rect(x + 1, y - 1, 3, 1, P.linea).rect(x, y, 2, 1, P.linea).rect(x + 3, y, 2, 1, P.linea).px(x - 1, y + 1, P.linea).px(x + 5, y + 1, P.linea);
}

// — Bocas: `b` es la línea de los labios —

function barbilla(c, cx, b, o) {
  if (!o.barba) c.rect(cx - 1, b + 4, 2, 1, PIEL[2]);
}

/** Con la boca abierta, la mandíbula baja: tapa un poco el cuello. */
function mandibula(c, cx, b, o) {
  if (o.barba) return;
  c.rect(cx - 6, b + 2, 12, 1, PIEL[2]).rect(cx - 5, b + 3, 10, 1, PIEL[2]).rect(cx - 3, b + 4, 6, 1, PIEL[1]);
}

function sonrisa(c, cx, b, labio, o) {
  c.rect(cx - 4, b, 8, 1, labio).rect(cx - 3, b + 1, 6, 1, BLANCO).rect(cx - 2, b + 2, 4, 1, labio).px(cx - 5, b - 1, labio).px(cx + 4, b - 1, labio);
  barbilla(c, cx, b, o);
}

function alegre(c, cx, b, labio, o) {
  mandibula(c, cx, b, o);
  c.px(cx - 6, b - 2, labio).px(cx + 5, b - 2, labio).rect(cx - 5, b - 1, 10, 1, labio);
  c.rect(cx - 5, b, 10, 1, labio).rect(cx - 4, b, 8, 1, BLANCO).rect(cx - 5, b + 1, 10, 1, labio).rect(cx - 4, b + 1, 8, 1, GARGANTA).rect(cx - 2, b + 1, 4, 1, LENGUA).rect(cx - 3, b + 2, 6, 1, labio);
}

function carcajada(c, cx, b, labio, o) {
  mandibula(c, cx, b, o);
  c.rect(cx - 6, b - 2, 12, 1, labio).rect(cx - 6, b - 1, 12, 2, labio).rect(cx - 5, b - 1, 10, 1, BLANCO).rect(cx - 5, b, 10, 1, GARGANTA);
  c.rect(cx - 5, b + 1, 10, 1, labio).rect(cx - 4, b + 1, 8, 1, GARGANTA).rect(cx - 2, b + 1, 4, 1, LENGUA);
  c.rect(cx - 4, b + 2, 8, 1, labio).rect(cx - 3, b + 2, 6, 1, LENGUA).rect(cx - 2, b + 3, 4, 1, labio);
}

function redonda(c, cx, b, labio, o) {
  mandibula(c, cx, b, o);
  c.round(cx - 3, b - 1, 6, 5, labio).rect(cx - 2, b, 4, 3, GARGANTA).rect(cx - 1, b + 2, 2, 1, LENGUA);
}

/** Comisuras hacia abajo. */
function torcida(c, cx, b, labio, o) {
  c.rect(cx - 3, b - 1, 6, 1, labio).rect(cx - 4, b, 2, 1, labio).rect(cx + 2, b, 2, 1, labio).px(cx - 5, b + 1, labio).px(cx + 4, b + 1, labio);
  barbilla(c, cx, b, o);
}
