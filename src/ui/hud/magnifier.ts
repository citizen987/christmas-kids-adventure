/** Lupa: aleja y acerca la vista con un solo dedo. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';

export class Magnifier {
  readonly root: HTMLButtonElement;

  constructor(onLook: () => void) {
    this.root = el('button', { type: 'button', class: 'lupa', 'data-testid': 'magnifier', sound: 'elegir', onClick: onLook });
    this.far = false;
  }

  set far(far: boolean) {
    this.root.classList.toggle('lejos', far);
    this.root.setAttribute('aria-label', t(far ? 'game.lookNear' : 'game.lookFar'));
  }
}
