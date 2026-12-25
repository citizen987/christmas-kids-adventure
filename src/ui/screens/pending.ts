/** Quién y qué falta por visitar: así nadie da vueltas sin saber a quién busca. */
import { t } from '../../content.ts';
import { button, el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

interface Pending { people: { id: string; name: string }[]; rooms: string[]; onBack: () => void }

const block = (title: string, list: HTMLElement) => el('div', { class: 'falta' }, el('h3', {}, title), list);

export function pendingPanel({ people, rooms, onBack }: Pending): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('pending.title'), 'data-testid': 'pending' },
    el('div', { class: 'panel libro' },
      el('h2', {}, t('pending.title')),
      // Solo las caras: se reconocen sin leer y caben todas.
      ...(people.length ? [block(t('pending.people'), el('ul', { class: 'caras' },
        ...people.map(({ id, name }) => el('li', {}, el('span', { role: 'img', 'aria-label': name }, picture(portrait(id), 2, 20))))))] : []),
      ...(rooms.length ? [block(t('pending.rooms'), el('ul', { class: 'sitios' }, ...rooms.map((name) => el('li', {}, name))))] : []),
      button(t('pending.back'), onBack, 'principal', 'volver')));
}
