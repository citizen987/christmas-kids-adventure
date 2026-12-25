/** Lo que se lleva encima. Al tocar un objeto queda elegido para usarlo; al tocarlo otra vez, se suelta. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export class Inventory {
  readonly root = el('div', { class: 'inventario', role: 'group', 'aria-label': t('game.inventory'), 'data-testid': 'inventory' });
  private ids: string[] = [];
  private chosen: string | null = null;

  constructor(private readonly onChoose: (id: string | null) => void) {}

  get selected(): string | null {
    return this.chosen;
  }

  set(ids: string[]): void {
    this.ids = ids;
    if (this.chosen && !ids.includes(this.chosen)) this.choose(null);
    else this.paint();
  }

  choose(id: string | null): void {
    this.chosen = id;
    this.paint();
    this.onChoose(id);
  }

  private paint(): void {
    this.root.replaceChildren(...this.ids.map((id) => el('button', {
      type: 'button', class: 'hueco', 'aria-label': t(`item.${id}`), 'aria-pressed': String(id === this.chosen), sound: id === this.chosen ? 'guardar' : 'sacar',
      onClick: () => this.choose(id === this.chosen ? null : id),
    }, picture(`objeto/${id}`, 3))));
  }
}
