/** Objetos que se pueden coger, con su brillo. */
import type * as Phaser from 'phaser';
import type { Placement } from '../logic/types.ts';
import type { Lighting } from './lighting.ts';

/** Para que un objeto se vea encima de la mesa en la que está. */
const LIFT = 12;

export class ItemSprites {
  private readonly sprites = new Map<string, { key: string; item: Phaser.GameObjects.Image; shine: Phaser.GameObjects.Image }>();

  constructor(private readonly scene: Phaser.Scene, private readonly lighting: Lighting) {}

  /** Deja en pantalla los de la lista, cada uno en su sitio. */
  sync(items: Placement[]): void {
    this.keep(items);
    for (const at of items) {
      const { id, x, y, look = id } = at;
      if (this.sprites.has(id)) continue;
      const item = this.scene.add.image(x, y - 8, 'atlas', `objeto/${look}`).setDepth(y + LIFT);
      const shine = this.scene.add.image(x + 6, y - 14, 'atlas', 'efecto/brillo').setDepth(y + LIFT);
      this.lighting.add(item, at);
      this.sprites.set(id, { key: keyOf(at), item, shine });
    }
  }

  /** Retira los que ya no están, o ya no están así. */
  keep(items: Placement[]): void {
    const keys = new Map(items.map((i) => [i.id, keyOf(i)]));
    for (const [id, { key, item, shine }] of this.sprites) {
      if (keys.get(id) === key) continue;
      item.destroy();
      shine.destroy();
      this.sprites.delete(id);
    }
  }

  animate(time: number): void {
    for (const { shine } of this.sprites.values()) shine.setVisible(time % 1.2 < 0.6);
  }
}

const keyOf = ({ x, y, look }: Placement) => `${x},${y},${look}`;
