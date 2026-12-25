/** Lo que se va reuniendo: un dibujo y cuántos se llevan. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export interface CollectionCount { id: string; icon: string; done: number; total: number }

/** `onOpen`: las que además se abren al tocarlas. */
export function collectionList(counts: CollectionCount[], onOpen: Record<string, () => void>): HTMLElement[] {
  return counts.map(({ id, icon, done, total }) => {
    const props = { class: 'coleccion', 'data-collection': id, 'aria-label': `${t(`collection.${id}`)}: ${done} / ${total}` };
    const content = [picture(`objeto/${icon}`, 2), `${done}/${total}`];
    const open = onOpen[id];
    return open ? el('button', { ...props, type: 'button', sound: 'carta', onClick: open }, ...content) : el('p', { ...props, role: 'img' }, ...content);
  });
}
