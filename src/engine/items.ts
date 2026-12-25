/** Objetos que se pueden coger, con su brillo. */
import type * as Phaser from 'phaser';
import type { Placement } from '../logic/types.ts';

/** Para que un objeto se vea encima de la mesa en la que está. */
const LIFT = 12;

export class ItemSprites {
  private readonly sprites = new Map<string, { item: Phaser.GameObjects.Image; shine: Phaser.GameObjects.Image }>();

  constructor(private readonly scene: Phaser.Scene) {}

  add({ id, x, y }: Placement): Phaser.GameObjects.Image {
    const item = this.scene.add.image(x, y - 8, 'atlas', `objeto/${id}`).setDepth(y + LIFT);
    const shine = this.scene.add.image(x + 6, y - 14, 'atlas', 'efecto/brillo').setDepth(y + LIFT);
    this.sprites.set(id, { item, shine });
    return item;
  }

  /** Retira los que ya no están en el escenario. */
  keep(ids: string[]): void {
    for (const [id, { item, shine }] of this.sprites) {
      if (ids.includes(id)) continue;
      item.destroy();
      shine.destroy();
      this.sprites.delete(id);
    }
  }

  animate(time: number): void {
    for (const { shine } of this.sprites.values()) shine.setVisible(time % 1.2 < 0.6);
  }
}
