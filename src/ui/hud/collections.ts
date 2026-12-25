/** Lo que se va reuniendo: un dibujo y cuántos se llevan. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export interface CollectionCount { id: string; icon: string; done: number; total: number }

/** El de `openable` es un botón. */
export function collectionList(counts: CollectionCount[], openable: string | undefined, onOpen: () => void): HTMLElement[] {
  return counts.map(({ id, icon, done, total }) => {
    const props = { class: 'coleccion', 'data-collection': id, 'aria-label': `${t(`collection.${id}`)}: ${done} / ${total}` };
    const content = [picture(`objeto/${icon}`, 2), `${done}/${total}`];
    return id === openable ? el('button', { ...props, type: 'button', sound: 'carta', onClick: onOpen }, ...content) : el('p', { ...props, role: 'img' }, ...content);
  });
}
