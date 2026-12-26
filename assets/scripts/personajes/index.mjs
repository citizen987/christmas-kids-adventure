/** Personajes: 3 vistas (de frente, de espaldas, de lado) × los fotogramas de `posturas.mjs`. */
import { Lienzo } from '../lienzo.mjs';
import { persona } from './figura.mjs';
import { GENTE } from './gente.mjs';
import { peluson, pelusonSentado, retratoPeluson } from './peluson.mjs';
import { perros, retratosPerros } from './perros.mjs';
import { POSTURAS } from './posturas.mjs';
import { CARAS } from './rasgos.mjs';
import { retrato } from './retrato.mjs';

/** Una hoja por personaje: filas de frente, de espaldas y de lado; un fotograma por columna. */
function hoja(dibujos) {
  const { w, h } = dibujos[0];
  const c = new Lienzo(w * POSTURAS, h * 3);
  dibujos.forEach((d, i) => c.paste(d, (i % POSTURAS) * w, Math.floor(i / POSTURAS) * h));
  return c;
}

export function personajes() {
  const out = {};
  for (const dir of ['down', 'up', 'side']) for (let n = 0; n < POSTURAS; n++) {
    for (const [id, o] of Object.entries(GENTE)) {
      (out[id] ??= []).push(persona(o, dir, n));
      (out[`${id}_sentado`] ??= []).push(persona(o, dir, n, true));
    }
    for (const [id, d] of Object.entries({ ...perros(dir, n), peluson: peluson(dir, n), peluson_sentado: pelusonSentado(dir, n), peluson_peinado: pelusonSentado(dir, n, true) })) (out[id] ??= []).push(d);
  }
  return Object.fromEntries(Object.entries(out).map(([id, dibujos]) => [id, hoja(dibujos)]));
}

/** Caras de los diálogos, con el doble de detalle. */
export const retratos = () => ({
  ...Object.fromEntries(Object.entries(GENTE).flatMap(([id, o]) => [[id, retrato(o)], ...(o.expresivo ? Object.keys(CARAS).map((cara) => [`${id}_${cara}`, retrato(o, cara)]) : [])])),
  ...retratosPerros(), peluson: retratoPeluson(),
});
