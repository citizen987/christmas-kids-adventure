/** Dibujos del atlas dentro de la página: retratos, portada e inventario. */
import { frames, url as atlasUrl } from 'virtual:atlas';
import type { Face } from '../logic/story/types.ts';
import { el } from './dom.ts';

/** Un personaje de frente. */
export const portrait = (character: string) => `personaje/${character}/down/0`;

/** Su cara, para los diálogos, con la expresión que toque. Quien no la tenga dibujada sale con la de siempre. */
export function face(character: string, expression?: Face): HTMLCanvasElement {
  const wanted = `retrato/${character}_${expression}`;
  return picture(expression && wanted in frames ? wanted : `retrato/${character}`, 2);
}

const sheet = new Image();
sheet.src = atlasUrl;
const sheetReady = sheet.decode().catch(() => undefined);

/** Dibujo del atlas como elemento de página, sin los márgenes vacíos. `crop` deja solo esas filas de arriba (para retratos). */
export function picture(id: string, scale: number, crop?: number): HTMLCanvasElement {
  const canvas = el('canvas', { class: 'dibujo', 'aria-hidden': 'true', width: 1, height: 1 });
  void sheetReady.then(() => {
    const { x, y, w, h } = frames[id].frame;
    const scratch = document.createElement('canvas');
    scratch.width = w;
    scratch.height = h;
    const context = scratch.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(sheet, x, y, w, h, 0, 0, w, h);
    const { data } = context.getImageData(0, 0, w, h);
    const used = (px: number, py: number) => data[(py * w + px) * 4 + 3] > 0;
    const columns = [...Array(w).keys()].filter((px) => [...Array(h).keys()].some((py) => used(px, py)));
    const rows = [...Array(h).keys()].filter((py) => columns.some((px) => used(px, py)));
    if (rows.length === 0) return;
    const width = columns.at(-1)! - columns[0] + 1;
    const height = Math.min(crop ?? h, rows.at(-1)! - rows[0] + 1);
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${width * scale}px`;
    canvas.style.height = `${height * scale}px`;
    canvas.getContext('2d')!.drawImage(scratch, columns[0], rows[0], width, height, 0, 0, width, height);
  });
  return canvas;
}
