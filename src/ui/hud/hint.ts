/** Pista de un gesto: una manopla que lo hace y una frase corta. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';

export type HintedGesture = 'drag' | 'pinch' | 'hold';

export function gestureHint(gesture: HintedGesture): HTMLElement {
  const hands = Array.from({ length: gesture === 'pinch' ? 2 : 1 }, () => el('i', {}));
  return el('span', { class: 'pista', 'data-testid': `hint-${gesture}` }, el('span', { class: `gesto ${gesture}`, 'aria-hidden': 'true' }, ...hands), t(`hint.${gesture}`));
}
