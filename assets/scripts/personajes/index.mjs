/** Personajes: 3 vistas (de frente, de espaldas, de lado) × 4 fotogramas (quieto, paso, paso, parpadeo). */
import { Lienzo } from '../lienzo.mjs';
import { persona } from './figura.mjs';
import { GENTE } from './gente.mjs';
import { peluson, pelusonSentado, retratoPeluson } from './peluson.mjs';
import { perros, retratosPerros } from './perros.mjs';
import { retrato } from './retrato.mjs';

/** Una hoja por personaje: filas de frente, de espaldas y de lado; cuatro fotogramas por fila. */
function hoja(dibujos) {
  const { w, h } = dibujos[0];
  const c = new Lienzo(w * 4, h * 3);
  dibujos.forEach((d, i) => c.paste(d, (i % 4) * w, Math.floor(i / 4) * h));
  return c;
}

export function personajes() {
  const out = {};
  for (const dir of ['down', 'up', 'side']) for (let n = 0; n < 4; n++) {
    for (const [id, o] of Object.entries(GENTE)) {
      (out[id] ??= []).push(persona(o, dir, n));
      (out[`${id}_sentado`] ??= []).push(persona(o, dir, n, true));
    }
    for (const [id, d] of Object.entries({ ...perros(dir, n), peluson: peluson(dir, n), peluson_sentado: pelusonSentado(dir, n), peluson_peinado: pelusonSentado(dir, n, true) })) (out[id] ??= []).push(d);
  }
  return Object.fromEntries(Object.entries(out).map(([id, dibujos]) => [id, hoja(dibujos)]));
}

/** Caras de los diálogos, con el doble de detalle. */
export const retratos = () => ({ ...Object.fromEntries(Object.entries(GENTE).map(([id, o]) => [id, retrato(o)])), ...retratosPerros(), peluson: retratoPeluson() });
