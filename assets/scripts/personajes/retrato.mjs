/** Cara de los diálogos: la misma persona del juego, de cerca y con ojos, cejas, gafas y sonrisa dibujados. */
import { Lienzo } from '../lienzo.mjs';
import { pintar } from '../modelo.mjs';
import { P } from '../paleta.mjs';
import { contorno, mezcla } from '../volumen.mjs';
import { CAMARA } from './camara.mjs';
import { PIEL } from './cabeza.mjs';
import { centro, cuerpo } from './figura.mjs';

const T = 44;
const ESCALA = 2.15;

export function retrato(o) {
  const c = new Lienzo(T, T);
  const alza = (10 * Math.PI) / 180;
  const cx = T / 2;
  const cy = o.lazo ? 24 : 21;
  pintar(c, cuerpo(o), cx, cy + centro(o) * Math.cos(alza) * ESCALA, { ...CAMARA, altura: 10, escala: ESCALA });
  rasgos(c, o, cx, cy + 3);
  return contorno(c);
}

/** `y` es la línea de los ojos. */
function rasgos(c, o, cx, y) {
  const d = o.nino ? 6 : 5.5; // Del centro de la cara al de cada ojo
  const sombra = PIEL[2];
  for (const i of [-1, 1]) {
    const x = Math.round(cx + i * d - 2.5);
    // Blanco, iris con brillo y párpado
    const alto = o.nino ? 5 : 4;
    c.round(x, y - 2, 5, alto, '#fffaf2');
    c.rect(x + 1, y - 2, 3, alto, o.ojos).rect(x + 2, y - 1, 1, alto - 2, P.linea).px(x + 1, y - 2, '#ffffff');
    c.rect(x + 1, y - 3, 3, 1, P.linea).px(x, y - 2, P.linea).px(x + 4, y - 2, P.linea);
    if (o.pestanas) c.px(i < 0 ? x - 1 : x + 5, y - 3, P.linea);
    // Ceja, un poco arqueada
    const yc = y - (o.gafas ? 7 : 6);
    for (let k = 0; k < 6; k++) {
      const fuera = i < 0 ? 5 - k : k;
      const X = x - (i < 0 ? 1 : 0) + k;
      c.px(X, yc + (fuera === 5 ? 2 : fuera === 4 ? 1 : 0), o.cejas);
      if (o.barba && fuera < 4) c.px(X, yc + 1, o.cejas);
    }
    if (o.gafas) {
      const [gx, gy, gw, gh] = [x - 2, y - 4, 9, 8];
      for (let k = 1; k < gw - 1; k++) c.px(gx + k, gy, o.gafas).px(gx + k, gy + gh - 1, o.gafas);
      for (let k = 1; k < gh - 1; k++) c.px(gx, gy + k, o.gafas).px(gx + gw - 1, gy + k, o.gafas);
      c.rect(i < 0 ? gx - 3 : gx + gw, gy + 2, 3, 1, o.gafas);
      c.px(gx + 1, gy + 2, '#ffffff').px(gx + 1, gy + 1, '#ffffff');
    }
  }
  if (o.gafas) c.rect(cx - 1, y - 2, 2, 1, o.gafas);
  // Nariz, mejillas y boca
  c.rect(cx - 1, y + 5, 3, 1, sombra).px(cx - 2, y + 4, sombra);
  if (!o.barba) for (const i of [-1, 1]) c.rect(Math.round(cx + i * 9 - 1.5), y + 4, 3, 2, mezcla(PIEL[3], '#e8606a', o.nino ? 0.4 : 0.26));
  const b = y + 8;
  const labio = o.labios ?? (o.barba ? '#a84a50' : '#b8444e');
  c.rect(cx - 4, b, 8, 1, labio).rect(cx - 3, b + 1, 6, 1, '#fffaf2').rect(cx - 2, b + 2, 4, 1, labio).px(cx - 5, b - 1, labio).px(cx + 4, b - 1, labio).px(cx - 4, b, labio).px(cx + 3, b, labio);
  if (!o.barba) c.rect(cx - 1, b + 4, 2, 1, sombra);
}
