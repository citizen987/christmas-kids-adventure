/** La carta de los regalos: un sello por regalo, con quien lo guarda. Se entiende sin leer. */
import { t } from '../../content.ts';
import type { LetterEntry } from '../../logic/story/letter.ts';
import { button, el } from '../dom.ts';
import { picture } from '../picture.ts';

function stamp({ item, status, art, room }: LetterEntry): HTMLElement {
  const gift = `objeto/${item}`;
  const label = status === 'seen' ? t(`room.${room}`) : t(`letter.${status}`);
  return el('li', { class: `sello-regalo ${status}`, 'data-testid': `letter-${item}` },
    // Sin descubrir es solo una sombra: ni el color se adelanta.
    el('span', { class: 'sello', 'aria-hidden': 'true' }, picture(status === 'seen' ? art : gift, status === 'seen' ? 2 : 3)),
    status !== 'unknown' && el('span', { class: 'oculto' }, `${t(`item.${item}`)}: `),
    label);
}

export function letterPanel({ entries, onBack }: { entries: LetterEntry[]; onBack: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('letter.title'), 'data-testid': 'letter' },
    el('div', { class: 'panel carta' },
      el('h2', {}, t('letter.title')),
      el('ul', { class: 'sellos' }, ...entries.map(stamp)),
      button(t('letter.back'), onBack, 'principal', 'volver')));
}
