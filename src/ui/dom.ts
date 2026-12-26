import { feedback } from '../feedback.ts';
import type { Cue } from '../logic/sound/types.ts';

type Child = Node | string | null | undefined | false;
/** `sound` es el momento que suena al tocarlo y, si lo dicen los datos, vibra. */
type Props = { class?: string; onClick?: () => void; sound?: Cue } & Record<string, unknown>;

/** Crea un elemento. Los textos entran siempre como texto, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'onClick') node.addEventListener('click', value as () => void);
    else if (key === 'sound') node.dataset.sound = String(value);
    else if (value === true) node.setAttribute(key, '');
    else if (value !== false && value != null) node.setAttribute(key, String(value));
  }
  // Después de la acción: así, al elegir un volumen, ya se oye y se nota con el nuevo.
  if (props.sound) node.addEventListener('click', () => feedback(props.sound!));
  node.append(...children.filter((c): c is Node | string => !!c));
  return node;
}

type Variant = '' | 'principal' | 'peligro';

/** Cada clase de botón trae su sonido; los que vuelven atrás o cancelan piden `volver`. */
export const button = (label: string, onClick: () => void, variant: Variant = '', sound: Cue = variant || 'boton') =>
  el('button', { class: `boton ${variant}`, type: 'button', onClick, sound }, label);

/** El que también se pulsa con el botón Atrás del móvil. Uno por pantalla, menos en el menú. */
export const backButton = (label: string, onClick: () => void, variant: Variant = '', sound: Cue = 'volver') => {
  const node = button(label, onClick, variant, sound);
  node.dataset.back = '';
  return node;
};
