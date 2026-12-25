import { frames, url as atlasUrl } from 'virtual:atlas';

type Child = Node | string | null | undefined | false;
type Props = { class?: string; onClick?: () => void } & Record<string, unknown>;

/** Crea un elemento. Los textos entran siempre como texto, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'onClick') node.addEventListener('click', value as () => void);
    else if (value === true) node.setAttribute(key, '');
    else if (value !== false && value != null) node.setAttribute(key, String(value));
  }
  node.append(...children.filter((c): c is Node | string => !!c));
  return node;
}

export const button = (label: string, onClick: () => void, variant = '') =>
  el('button', { class: `boton ${variant}`, type: 'button', onClick }, label);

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
