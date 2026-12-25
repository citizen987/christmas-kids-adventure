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
