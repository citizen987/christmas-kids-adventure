/** La hoja del detective: qué se sabe de cada regalo. */
import { t } from '../../content.ts';
import type { CaseSheet } from '../../logic/story/casefile.ts';
import { backButton, el } from '../dom.ts';
import { picture } from '../picture.ts';

export function casefilePanel({ entries, note }: CaseSheet, onBack: () => void): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('case.title'), 'data-testid': 'casefile' },
    el('div', { class: 'panel libro' },
      el('h2', {}, t('case.title')),
      el('ul', { class: 'caso' }, ...entries.map(({ item, status, art }) => el('li', { 'data-item': item, 'data-status': status },
        el('span', { role: 'img', 'aria-label': t(`item.${item}`) }, picture(`objeto/${item}`, 2)),
        el('span', {}, t(`case.${item}.${status}`)),
        // La frase ya lo dice: el dibujo es para quien aún no lee.
        el('span', { class: 'donde', 'aria-hidden': 'true' }, art ? picture(`vineta/${art}`, 1) : status === 'lost' && '?')))),
      el('p', { class: 'sospechoso' }, el('b', {}, t('case.suspect')), ` ${t(`case.note.${note}`)}`),
      backButton(t('casefile.back'), onBack, 'principal')));
}
