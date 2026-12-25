/** Lo que se ve encima del juego: estancia, pausa, avisos, inventario y diálogos. */
import { items, t } from '../content';
import { button, el, picture } from './dom';

/** Evita que el mismo toque que abre un diálogo lo pase sin leer. */
const DIALOG_GUARD_MS = 300;
const TOAST_MS = 2200;

export class Hud {
  readonly root: HTMLElement;
  private readonly room = el('p', { class: 'estancia', 'data-testid': 'room' });
  private readonly toastBox = el('p', { class: 'globo-aviso', role: 'status', 'data-testid': 'toast' });
  private readonly inventory = el('div', { class: 'inventario', role: 'group', 'aria-label': t('game.inventory'), 'data-testid': 'inventory' });
  private dialog: HTMLElement | null = null;
  private toastTimer = 0;

  constructor(onPause: () => void) {
    const pause = button('', onPause, 'pausa');
    pause.setAttribute('aria-label', t('pause.open'));
    this.root = el('div', { class: 'hud', 'data-testid': 'hud' }, this.room, pause, this.toastBox, this.inventory);
  }

  get talking(): boolean {
    return this.dialog !== null;
  }

  setRoom(name: string): void {
    this.room.textContent = name;
    // Reinicia la animación para que se note el cambio.
    this.room.classList.remove('nueva');
    void this.room.offsetWidth;
    this.room.classList.add('nueva');
  }

  toast(text: string): void {
    this.toastBox.textContent = text;
    this.toastBox.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastBox.classList.remove('visible'), TOAST_MS);
  }

  setInventory(ids: string[]): void {
    this.inventory.replaceChildren(...ids.map((id) => {
      const slot = el('button', { type: 'button', class: 'hueco', 'aria-label': t(`item.${id}`), onClick: () => this.toast(t(`item.${id}.desc`)) },
        picture(items[id].sprite, 3));
      return slot;
    }));
  }

  talk(o: { character: string; name: string; lines: string[]; onEnd: () => void }): void {
    let index = 0;
    let shownAt = 0;
    const text = el('p', { class: 'frase', 'aria-live': 'polite' });
    const show = () => {
      text.textContent = o.lines[index];
      shownAt = performance.now();
    };
    const next = () => {
      if (performance.now() - shownAt < DIALOG_GUARD_MS) return;
      index++;
      if (index < o.lines.length) return show();
      this.dialog?.remove();
      this.dialog = null;
      o.onEnd();
    };
    this.dialog = el('button', { type: 'button', class: 'dialogo', 'data-testid': 'dialog', onClick: next },
      el('span', { class: 'caja' },
        el('span', { class: 'retrato' }, picture(`personaje/${o.character}/down/0`, 4, 20)),
        el('span', { class: 'texto' }, el('strong', {}, o.name), text, el('small', {}, t('dialog.next')))));
    show();
    this.root.append(this.dialog);
  }
}
