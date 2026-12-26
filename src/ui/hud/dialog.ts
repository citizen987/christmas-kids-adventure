/** Caja de diálogo: retrato a la izquierda, nombre en su placa y el texto, que se va escribiendo. */
import { sounds } from '../../audio/sounds.ts';
import { game, t } from '../../content.ts';
import { babble } from '../../logic/sound/speech.ts';
import type { Face } from '../../logic/story/types.ts';
import { calm } from '../../motion.ts';
import { el } from '../dom.ts';
import { face } from '../picture.ts';

/** Evita que el mismo toque que abre un diálogo lo pase sin leer. */
const GUARD_MS = 300;
const LETTERS_PER_SECOND = 45;
/** Segundos que espera la voz: a que suene el papel, o el sonido que lleve la frase. */
const VOICE_DELAY = { paper: 0.06, sound: 0.35 };

export interface Speech { character: string; name: string; text: string; /** Lo que suena al salir la frase. */ sound?: string; /** Con qué cara la dice. */ face?: Face; /** Su aspecto, si no es el de siempre. */ look?: string }

export interface Dialog {
  root: HTMLElement;
  /** Píxeles que tapa por abajo con la frase más larga: así la vista no se mueve de una a otra. Hay que estar en la página. */
  covered(): number;
}

/** `onSpeak` dice quién habla mientras se escribe su frase, y `undefined` al terminarla. */
export function dialogBox(speeches: Speech[], onSpeak: (character?: string) => void, onEnd: () => void): Dialog {
  const instant = calm.matches;
  let index = 0;
  let shownAt = 0;
  let writing = false;
  const stamp = el('span', { class: 'retrato' });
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
    // Lo que cuenta el narrador va entre paréntesis: ahí nadie mueve la boca.
    const aloud = writing && !speeches[index].text.startsWith('(');
    onSpeak(aloud ? speeches[index].character : undefined);
  };
  const tick = () => {
    if (!writing || !root.isConnected) return;
    write(Math.floor(((performance.now() - shownAt) / 1000) * LETTERS_PER_SECOND));
    requestAnimationFrame(tick);
  };
  const show = () => {
    const speech = speeches[index];
    const before = speeches[index - 1];
    if (speech.character !== before?.character || speech.face !== before.face) stamp.replaceChildren(face(speech.character, speech.face, speech.look));
    stamp.dataset.cara = speech.face ?? 'normal';
    name.textContent = speech.name;
    if (speech.sound) sounds.playWorld(speech.sound);
    const voice = game.content.sounds.voices[speech.character];
    sounds.speak(speech.character, voice ? babble(speech.text, voice, LETTERS_PER_SECOND) : [], VOICE_DELAY[speech.sound ? 'sound' : 'paper']);
    shownAt = performance.now();
    write(instant ? Infinity : 0);
    requestAnimationFrame(tick);
  };
  /** El primer toque termina de escribir la frase; el siguiente la pasa. */
  const next = () => {
    if (performance.now() - shownAt < GUARD_MS) return;
    sounds.play('pasar');
    sounds.hush();
    if (writing) return write(Infinity);
    index++;
    if (index < speeches.length) show();
    else onEnd();
  };
  const card = el('span', { class: 'caja' }, stamp, name, text, el('span', { class: 'seguir', role: 'img', 'aria-label': t('dialog.next') }));
  const covered = () => {
    const now = [written.textContent, pending.textContent];
    written.textContent = '';
    const heights = speeches.map((speech) => {
      pending.textContent = speech.text;
      // La placa del nombre sobresale por arriba.
      return root.clientHeight - card.offsetTop - Math.min(0, name.offsetTop);
    });
    [written.textContent, pending.textContent] = now;
    return Math.max(...heights);
  };
  const root = el('button', { type: 'button', class: 'dialogo', 'data-testid': 'dialog', onClick: next }, card);
  show();
  sounds.play('carta');
  return { root, covered };
}
