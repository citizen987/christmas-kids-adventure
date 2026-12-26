/** Lo que hay al otro lado del portón: el camino sigue hasta una calle nevada, con rodadas y un buzón. No se puede pisar. */
import { manchas } from '../lienzo.mjs';
import { M, cilindro, cojin, dibujo, mezcla, tono } from '../volumen.mjs';
import { nieve, piedra } from './exterior.mjs';
import { H, mapa } from './plano.mjs';

/** Donde el camino sale del escenario, por abajo. */
export const SALIDA = mapa.path.lines[0].at(-1)[0];
const MEDIA = 23;
/** Centro de la calle, con una curva muy suave. */
const eje = (x) => H + 60 + 5 * Math.sin((x - SALIDA) / 150) + 2 * Math.sin(x / 47);
/** Rodadas de dos coches, medidas desde el eje. */
const RODADAS = [-16, -7, 6, 15];

/** Hasta dónde llega la calle, con los montones de nieve de sus orillas. */
export const bordeCalle = (x) => [eje(x) - MEDIA - 7, eje(x) + MEDIA + 7];

const enCamino = (x, y) => y < eje(x) - MEDIA + 2 && Math.abs(x - SALIDA) + (manchas(x, y, 12, 15) - 0.5) * 9 < mapa.path.width / 2;

/** Color del suelo de fuera, de cualquier punto. */
export function sueloDeFuera(x, y) {
  if (y < H) return nieve(x, y);
  if (enCamino(x, y)) {
    const color = piedra(x, y * 1.2, 12, 16, 2) ?? M.nieve[2];
    if (!enCamino(x, y - 1) && y > H || !enCamino(x - 1, y)) return mezcla(color, '#33305e', 0.5);
    return enCamino(x - 3, y) ? color : mezcla(color, '#33305e', 0.25);
  }
  if (enCamino(x + 1, y)) return '#ffffff';
  if (enCamino(x - 1, y)) return M.nieve[2];
  const d = y - eje(x) + (manchas(x, y, 15, 41) - 0.5) * 5;
  const fuera = Math.abs(d) - MEDIA;
  // Montones que deja el quitanieves: claros por arriba y con su sombra sobre la calle
  if (fuera >= 0) {
    if (fuera > 6 || Math.abs(x - SALIDA) < mapa.path.width / 2 + 2 && d < 0) return nieve(x, y);
    const alto = Math.sin((fuera / 6) * Math.PI) * 0.16;
    return tono(M.nieve, 0.8 + (d < 0 ? (fuera < 2 ? -0.3 : alto) : fuera < 3 ? alto + 0.12 : -0.12), x, y, 0.4);
  }
  if (d < 0 && fuera > -3) return M.nieve[1];
  // Rodadas: hundidas, con el dibujo de la rueda
  for (const r of RODADAS) {
    const k = Math.floor(y - eje(x) - r - (r < 0 ? 2 : -2) * Math.sin(x / 110 + (r < 0 ? 0 : 2)));
    // A ratos la nieve recién caída las borra
    if (k < -1 || k > 2 || manchas(x, y * 3, 30, 47) > 0.76) continue;
    if (k === 2) return M.nieve[5];
    return k === -1 ? M.nieve[1] : mezcla(M.nieve[2], M.nieve[0], (x + k * 2 + 900) % 5 < 2 ? 0.75 : 0.35);
  }
  return tono(M.nieve, 0.6 + (manchas(x * 0.4, y, 9, 44) - 0.5) * 0.3, x, y, 0.3);
}

/** Buzón de madera con tejadillo nevado: apagado, para que no parezca que se puede tocar. */
export const buzon = () => dibujo(18, 30, (c) => {
  cilindro(c, 7, 14, 4, 15, M.oscura);
  for (let y = 8; y < 17; y++) for (let x = 2; x < 16; x++) c.px(x, y, tono(M.madera, 0.66 - (x - 2) * 0.03 - (y - 8) * 0.02, x, y, 0.2));
  c.rect(5, 11, 8, 1, M.oscura[0]).rect(5, 12, 8, 1, M.madera[4]);
  cojin(c, 1, 2, 16, 7, 4, M.nieve, 4, 0.14);
  c.rect(4, 28, 10, 1, M.nieve[5]);
});
