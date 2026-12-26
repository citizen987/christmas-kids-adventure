/** Cara de los diálogos: la misma persona del juego, de cerca. Los rasgos y sus expresiones están en `rasgos.mjs`. */
import { Lienzo } from '../lienzo.mjs';
import { pintar } from '../modelo.mjs';
import { contorno } from '../volumen.mjs';
import { CAMARA } from './camara.mjs';
import { centro, cuerpo } from './figura.mjs';
import { rasgos } from './rasgos.mjs';

const T = 44;
const ESCALA = 2.15;

/** `cara`: una de las de `CARAS`. Sin ella, la normal. */
export function retrato(o, cara) {
  const c = new Lienzo(T, T);
  const alza = (10 * Math.PI) / 180;
  const cx = T / 2;
  const cy = o.lazo ? 24 : 21;
  pintar(c, cuerpo(o), cx, cy + centro(o) * Math.cos(alza) * ESCALA, { ...CAMARA, altura: 10, escala: ESCALA });
  rasgos(c, o, cx, cy + 3, cara);
  return contorno(c);
}
