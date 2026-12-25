/** Lo que se lleva encima. Al tocar un objeto se lee su descripción. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export class Inventory {
  readonly root = el('div', { class: 'inventario', role: 'group', 'aria-label': t('game.inventory'), 'data-testid': 'inventory' });

  constructor(private readonly onTap: (id: string) => void) {}

  set(ids: string[]): void {
    this.root.replaceChildren(...ids.map((id) =>
      el('button', { type: 'button', class: 'hueco', 'aria-label': t(`item.${id}`), onClick: () => this.onTap(id) }, picture(`objeto/${id}`, 3))));
  }
}
