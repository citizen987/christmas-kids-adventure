import atlasUrl from '../../assets/graficos/atlas.png';
import atlasData from '../../assets/graficos/atlas.json';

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
const frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> = atlasData.frames;

/** Dibujo del atlas como elemento de página. `crop` recorta la parte de arriba (para retratos). */
export function picture(id: string, scale: number, crop?: number): HTMLCanvasElement {
  const { x, y, w, h } = frames[id].frame;
  const height = Math.min(crop ?? h, h);
  const canvas = el('canvas', { class: 'dibujo', 'aria-hidden': 'true', width: w, height });
  canvas.style.width = `${w * scale}px`;
  canvas.style.height = `${height * scale}px`;
  void sheetReady.then(() => canvas.getContext('2d')?.drawImage(sheet, x, y, w, height, 0, 0, w, height));
  return canvas;
}
