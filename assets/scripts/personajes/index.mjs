/** Personajes: 3 vistas (de frente, de espaldas, de lado) × los fotogramas de `posturas.mjs`. */
import { Lienzo } from '../lienzo.mjs';
import { patinador, persona } from './figura.mjs';
import { GENTE } from './gente.mjs';
import { cojin, peluson, pelusonSentado } from './peluson.mjs';
import { perros } from './perros.mjs';
import { POSTURAS } from './posturas.mjs';
import { retrato } from './retrato.mjs';
import { retratosPeluson } from './retrato-peluson.mjs';
import { retratosPerros } from './retrato-perros.mjs';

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
      // Solo los niños: son los que se manejan.
      if (o.nino) (out[`${id}_patinando`] ??= []).push(patinador(o, dir, n));
    }
    for (const [id, d] of Object.entries({ ...perros(dir, n), peluson: peluson(dir, n), peluson_cojin: cojin(dir, n), peluson_sentado: pelusonSentado(dir, n), peluson_peinado: pelusonSentado(dir, n, true) })) (out[id] ??= []).push(d);
  }
  return Object.fromEntries(Object.entries(out).map(([id, dibujos]) => [id, hoja(dibujos)]));
}

/** Caras de los diálogos, con el doble de detalle. */
export const retratos = () => ({
  ...Object.fromEntries(Object.entries(GENTE).flatMap(([id, o]) => [[id, retrato(o)], ...o.caras.map((cara) => [`${id}_${cara}`, retrato(o, cara)])])),
  ...retratosPerros(), ...retratosPeluson(),
});
