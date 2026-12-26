/** Walkie-talkie: pide una pista al otro niño desde cualquier sitio. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';

export class Walkie {
  readonly root: HTMLButtonElement;

  constructor(onCall: () => void) {
    this.root = el('button', { type: 'button', class: 'walkie', 'aria-label': t('walkie.call'), 'data-testid': 'walkie', sound: 'walkie', onClick: onCall },
      el('span', { class: 'ondas', 'aria-hidden': 'true' }),
      el('span', { class: 'krrr', 'aria-hidden': 'true' }, t('walkie.nudge')));
  }

  /** Tiembla, como si llamaran, y dice «¿Krrr?», pero no se abre solo: contestar es cosa de quien juega. */
  set nudging(on: boolean) {
    this.root.classList.toggle('avisa', on);
  }

  /** Durante una conversación no se puede llamar. */
  set busy(busy: boolean) {
    this.root.disabled = busy;
  }
}
