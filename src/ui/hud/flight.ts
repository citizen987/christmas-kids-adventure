/** Un objeto recién conseguido: asoma sobre la cabeza del protagonista y vuela hasta su sitio. */
import type { Point } from '../../logic/types.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

const MS = 1000;
/** Partes del vuelo: asomar, quedarse un momento a la vista y salir volando. */
const RISEN = 0.2;
const LEAVES = 0.5;
const RISE = 18;
const STEPS = 14;

const easeOut = (t: number) => 1 - (1 - t) ** 2;
const easeIn = (t: number) => t * t;

/** `look` es el dibujo del objeto. `from` y `to` van en píxeles de `layer`. `onLand` se llama al llegar. */
export function fly(layer: HTMLElement, look: string, from: Point, to: Point, onLand: () => void): void {
  const node = el('span', { class: 'vuelo', 'data-testid': 'flight' }, picture(`objeto/${look}`, 3));
  const at = (x: number, y: number, scale: number, offset: number): Keyframe => ({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`, offset });
  const top = from.y - RISE;
  const frames = [at(from.x, from.y, 0.3, 0), at(from.x, top, 1.15, RISEN), at(from.x, top, 1, RISEN + 0.08), at(from.x, top, 1, LEAVES)];
  // Una curva: sale hacia arriba y cae en su sitio.
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const arc = Math.sin(t * Math.PI) * 26;
    frames.push(at(from.x + (to.x - from.x) * easeOut(t), top + (to.y - top) * easeIn(t) - arc, 1, LEAVES + t * (1 - LEAVES)));
  }
  layer.append(node);
  const flight = node.animate(frames, { duration: MS, fill: 'both' });
  flight.onfinish = () => { node.remove(); onLand(); };
}

/** El sitio que lo recibe da un respingo. */
export const bump = (node: HTMLElement) => node.animate({ scale: ['1', '1.16', '0.96', '1'] }, { duration: 280, easing: 'ease-out' });
