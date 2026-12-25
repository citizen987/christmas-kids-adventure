/** Lo que se ve encima del juego: estancia, pausa, avisos, inventario y diálogos. */
import { t } from '../../content.ts';
import type { Point } from '../../logic/types.ts';
import { calm } from '../../motion.ts';
import { el } from '../dom.ts';
import { dialogBox, type Speech } from './dialog.ts';
import { collectionList, type CollectionCount } from './collections.ts';
import { bump, fly } from './flight.ts';
import { gestureHint, type HintedGesture } from './hint.ts';
import { Inventory } from './inventory.ts';
import { Magnifier } from './magnifier.ts';
import { Walkie } from './walkie.ts';

const TOAST_MS = 2200;

export class Hud {
  readonly root: HTMLElement;
  private readonly room = el('p', { class: 'estancia', 'data-testid': 'room' });
  private readonly toastBox = el('p', { class: 'globo-aviso', role: 'status', 'data-testid': 'toast' });
  private readonly inventory = new Inventory(() => this.paintToast());
  private readonly magnifier: Magnifier;
  private readonly walkie: Walkie;
  private readonly onOpen: Record<string, () => void>;
  private readonly collections = el('div', { class: 'colecciones', 'data-testid': 'collections' });
  private dialog: HTMLElement | null = null;
  /** Quien está diciendo una frase, mientras se escribe. */
  speaking: string | undefined;
  private toastTimer = 0;
  private message: string | null = null;
  private hint: HintedGesture | null = null;

  /** `onOpen`: qué hacer al tocar el cartelito de cada colección, si se puede. */
  constructor({ onPause, onLook, onCall, onOpen }: { onPause: () => void; onLook: () => void; onCall: () => void; onOpen: Record<string, () => void> }) {
    this.onOpen = onOpen;
    this.walkie = new Walkie(onCall);
    this.magnifier = new Magnifier(onLook);
    const pause = el('button', { type: 'button', class: 'pausa', 'aria-label': t('pause.open'), sound: 'pausa', onClick: onPause });
    this.root = el('div', { class: 'hud', 'data-testid': 'hud' }, this.room, this.walkie.root, pause, this.magnifier.root, this.collections, this.toastBox, this.inventory.root);
  }

  get talking(): boolean {
    return this.dialog !== null;
  }

  /** Hay algo que leer: no es momento de pistas. */
  get busy(): boolean {
    return this.talking || !!this.message || !!this.using;
  }

  /** Objeto del inventario elegido para usarlo. */
  get using(): string | null {
    return this.inventory.selected;
  }

  stopUsing(): void {
    if (this.using) this.inventory.choose(null);
  }

  setRoom(name: string): void {
    this.room.textContent = name;
    // Reinicia la animación para que se note el cambio.
    this.room.classList.remove('nueva');
    void this.room.offsetWidth;
    this.room.classList.add('nueva');
  }

  /** ¿Se está viendo la casa desde lejos? */
  setFar(far: boolean): void {
    this.magnifier.far = far;
  }

  /** Avisa, o deja de avisar, de que se puede pedir ayuda. */
  setNudge(on: boolean): void {
    this.walkie.nudging = on;
  }

  setInventory(ids: string[]): void {
    this.inventory.set(ids);
  }

  setCollections(counts: CollectionCount[]): void {
    this.collections.replaceChildren(...collectionList(counts, this.onOpen));
  }

  /** El cartelito de una colección da un respingo: hay algo nuevo. */
  bumpCollection(id: string): void {
    const card = this.collections.querySelector<HTMLElement>(`[data-collection="${id}"]`);
    if (card && !calm.matches) bump(card);
  }

  /** Un objeto va a llegar volando: hasta entonces no se ve en su hueco. Se dice antes de `setInventory`. */
  expect(id: string): void {
    if (!calm.matches) this.inventory.expect(id);
  }

  /** Vuela de un punto de la pantalla a su hueco, o al cartelito de su colección. */
  receive({ id, look, collection }: { id: string; look: string; collection?: string }, from: Point): void {
    const place = () => this.inventory.slot(id) ?? this.collections.querySelector<HTMLElement>(`[data-collection="${collection}"]`);
    const goal = place();
    if (!goal || calm.matches) return this.inventory.arrive(id);
    const layer = this.root.getBoundingClientRect();
    const { x, y, width, height } = goal.getBoundingClientRect();
    const inLayer = (p: Point) => ({ x: p.x - layer.x, y: p.y - layer.y });
    fly(this.root, look, inLayer(from), inLayer({ x: x + width / 2, y: y + height / 2 }), () => {
      this.inventory.arrive(id);
      const landed = place();
      if (landed) bump(landed);
    });
  }

  /** Enseña un gesto, o deja de hacerlo. */
  setHint(hint: HintedGesture | null): void {
    if (hint === this.hint) return;
    this.hint = hint;
    this.paintToast();
  }

  toast(text: string): void {
    this.message = text;
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => { this.message = null; this.paintToast(); }, TOAST_MS);
    this.paintToast();
  }

  /** Un aviso dura un momento; mientras hay un objeto elegido, se lee qué es y cómo se usa. Las pistas, lo último. */
  private paintToast(): void {
    const { message, using, hint } = this;
    this.toastBox.classList.toggle('visible', !!message || !!using || !!hint);
    if (message) this.toastBox.replaceChildren(message);
    else if (using) this.toastBox.replaceChildren(t(`item.${using}.desc`), el('small', {}, t('game.using')));
    else if (hint) this.toastBox.replaceChildren(gestureHint(hint));
  }

  /** Muestra una conversación. `onEnd` se llama al pasar la última frase. */
  talk(speeches: Speech[], onEnd: () => void): void {
    this.walkie.busy = true;
    this.dialog = dialogBox(speeches, (character) => { this.speaking = character; }, () => {
      this.dialog?.remove();
      this.dialog = null;
      this.walkie.busy = false;
      onEnd();
    });
    this.root.append(this.dialog);
  }
}
