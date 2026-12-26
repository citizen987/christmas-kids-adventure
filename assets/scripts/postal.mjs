/** La postal que enseñan WhatsApp y otras aplicaciones al compartir el enlace: los de la portada, en la nieve. Se monta con los PNG ya guardados. */
import { adornos } from './interfaz/adornos.mjs';
import { paisaje } from './interfaz/paisaje.mjs';
import { Lienzo } from './lienzo.mjs';
import { quieto, suelto } from './vinetas.mjs';

/** Lo que piden esas aplicaciones para enseñarla grande. */
export const ANCHO = 1200;
export const ALTO = 630;
/** Lo que mide cada píxel dibujado: grande, porque se ve en miniatura. */
const PUNTO = 8;
/** Dónde pisan. El segundo, en el centro y algo por delante: algunas aplicaciones recortan un cuadrado. */
const SITIOS = [[47, 70], [75, 73], [103, 70]];
const REGALOS = [['regalo_azul', 11, 58], ['regalo_rojo', 20, 61], ['regalo_morado', 114, 61], ['regalo_dorado', 124, 58]];

/** `quienes`: los tres de la portada, de izquierda a derecha. */
export function postal(quienes) {
  const [w, h] = [Math.ceil(ANCHO / PUNTO), Math.ceil(ALTO / PUNTO)];
  const c = new Lienzo(w, h);
  const { paisaje: pueblo, copos } = paisaje();
  // Bajado hasta que no asoma el cielo: el pueblo llena la postal.
  c.encima(pueblo, -18, -52);
  const { guirnalda } = adornos();
  // Tiene dos fotogramas, uno sobre otro: basta el primero.
  const tira = new Lienzo(guirnalda.w, guirnalda.h / 2).encima(guirnalda, 0, 0);
  for (const x of [-69, 27, 123]) c.encima(tira, x, -3);
  for (const [id, x, y] of REGALOS) {
    c.ellipse(x + 7.5, y + 14, 8, 2, '#9db4dc').encima(suelto(`objeto/${id}`), x, y);
  }
  c.encima(copos, 0, 0).encima(copos, 128, 0);
  for (const i of [0, 2, 1]) {
    const quien = quieto(quienes[i]);
    const [x, y] = SITIOS[i];
    c.ellipse(x, y, 12, 2.5, '#8ea7d3').encima(quien, Math.round(x - quien.w / 2), y + 2 - quien.h);
  }
  return c.ampliado(ANCHO, ALTO, PUNTO);
}
