/** Caja de diálogo: retrato a la izquierda, nombre en su placa y el texto, que se va escribiendo. */
import { sounds } from '../../audio/sounds.ts';
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

/** Evita que el mismo toque que abre un diálogo lo pase sin leer. */
const GUARD_MS = 300;
const LETTERS_PER_SECOND = 45;

export interface Speech { character: string; name: string; text: string }

export function dialogBox(speeches: Speech[], onEnd: () => void): HTMLElement {
  const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let shownAt = 0;
  let writing = false;
  const face = el('span', { class: 'retrato' });
  const name = el('strong');
  // La frase entera está siempre: así no baila al escribirse y un lector de pantalla la lee de una vez.
  const written = el('span');
  const pending = el('span', { class: 'pendiente' });
  const text = el('p', { class: 'frase', 'aria-live': 'polite' }, written, pending);

  const write = (letters: number) => {
    const all = [...speeches[index].text];
    written.textContent = all.slice(0, letters).join('');
    pending.textContent = all.slice(letters).join('');
    writing = letters < all.length;
    root.classList.toggle('escribiendo', writing);
  };
  const tick = () => {
    if (!writing || !root.isConnected) return;
    write(Math.floor(((performance.now() - shownAt) / 1000) * LETTERS_PER_SECOND));
    requestAnimationFrame(tick);
  };
  const show = () => {
    const speech = speeches[index];
    if (speech.character !== speeches[index - 1]?.character) face.replaceChildren(picture(portrait(speech.character), 4, 20));
    name.textContent = speech.name;
    shownAt = performance.now();
    write(instant ? Infinity : 0);
    requestAnimationFrame(tick);
  };
  /** El primer toque termina de escribir la frase; el siguiente la pasa. */
  const next = () => {
    if (performance.now() - shownAt < GUARD_MS) return;
    sounds.play('pasar');
    if (writing) return write(Infinity);
    index++;
    if (index < speeches.length) show();
    else onEnd();
  };
  const root = el('button', { type: 'button', class: 'dialogo', 'data-testid': 'dialog', onClick: next },
    el('span', { class: 'caja' }, face, name, text, el('span', { class: 'seguir', role: 'img', 'aria-label': t('dialog.next') })));
  show();
  sounds.play('carta');
  return root;
}
