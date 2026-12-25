/** Caja de diálogo: una frase cada vez, con el retrato de quien habla. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

/** Evita que el mismo toque que abre un diálogo lo pase sin leer. */
const GUARD_MS = 300;

export interface Speech { character: string; name: string; text: string }

export function dialogBox(speeches: Speech[], onEnd: () => void): HTMLElement {
  let index = 0;
  let shownAt = 0;
  const face = el('span', { class: 'retrato' });
  const name = el('strong');
  const text = el('p', { class: 'frase', 'aria-live': 'polite' });
  const show = () => {
    const speech = speeches[index];
    if (speech.character !== speeches[index - 1]?.character) face.replaceChildren(picture(portrait(speech.character), 4, 20));
    name.textContent = speech.name;
    text.textContent = speech.text;
    shownAt = performance.now();
  };
  const next = () => {
    if (performance.now() - shownAt < GUARD_MS) return;
    index++;
    if (index < speeches.length) show();
    else onEnd();
  };
  show();
  return el('button', { type: 'button', class: 'dialogo', 'data-testid': 'dialog', onClick: next },
    el('span', { class: 'caja' }, face, el('span', { class: 'texto' }, name, text, el('small', {}, t('dialog.next')))));
}
