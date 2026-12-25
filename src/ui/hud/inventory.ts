/** Lo que se lleva encima. Al tocar un objeto queda elegido para usarlo; al tocarlo otra vez, se suelta. */
import { t } from '../../content.ts';
import { el } from '../dom.ts';
import { picture } from '../picture.ts';

export class Inventory {
  readonly root = el('div', { class: 'inventario', role: 'group', 'aria-label': t('game.inventory'), 'data-testid': 'inventory' });
  private ids: string[] = [];
  private chosen: string | null = null;
  /** Los que aún vienen volando: su hueco espera vacío. */
  private readonly coming = new Set<string>();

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

  /** Guarda el hueco vacío hasta que llegue. Se dice antes de `set`. */
  expect(id: string): void {
    this.coming.add(id);
  }

  arrive(id: string): void {
    this.coming.delete(id);
    this.slot(id)?.classList.remove('esperando');
  }

  slot(id: string): HTMLElement | undefined {
    return this.root.children[this.ids.indexOf(id)] as HTMLElement | undefined;
  }

  private paint(): void {
    this.root.replaceChildren(...this.ids.map((id) => el('button', {
      type: 'button', class: `hueco${this.coming.has(id) ? ' esperando' : ''}`, 'aria-label': t(`item.${id}`), 'aria-pressed': String(id === this.chosen), sound: id === this.chosen ? 'guardar' : 'sacar',
      onClick: () => this.choose(id === this.chosen ? null : id),
    }, picture(`objeto/${id}`, 3))));
  }
}
