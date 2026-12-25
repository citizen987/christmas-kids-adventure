/** Lo que se va reuniendo: un dibujo y cuántos se llevan. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export interface CollectionCount { id: string; icon: string; done: number; total: number }

export function collectionList(counts: CollectionCount[]): HTMLElement[] {
  return counts.map(({ id, icon, done, total }) =>
    el('p', { class: 'coleccion', 'data-collection': id, role: 'img', 'aria-label': `${t(`collection.${id}`)}: ${done} / ${total}` }, picture(`objeto/${icon}`, 2), `${done}/${total}`));
}
