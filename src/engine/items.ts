/** Objetos que se pueden coger, con su brillo. */
import type * as Phaser from 'phaser';
import type { Placement } from '../logic/types.ts';
import { sounds } from '../audio/sounds.ts';
import { lightOf, type Lit } from './glow.ts';
import { hop, rest } from './hop.ts';
import type { Lighting } from './lighting.ts';

export class ItemSprites {
  private readonly sprites = new Map<string, { key: string; item: Phaser.GameObjects.Image; shine: Phaser.GameObjects.Image }>();

  constructor(private readonly scene: Phaser.Scene, private readonly lighting: Lighting, private readonly depthOf: (item: Placement) => number) {}

  /** Deja en pantalla los de la lista, cada uno en su sitio. */
  sync(items: Placement[]): void {
    this.keep(items);
    for (const at of items) {
      const { id, x, y, look = id } = at;
      if (this.sprites.has(id)) continue;
      const depth = this.depthOf(at);
      const item = this.scene.add.image(x, y, 'atlas', `objeto/${look}`).setOrigin(0.5, 1).setDepth(depth);
      const shine = this.scene.add.image(x + 6, y - 14, 'atlas', 'efecto/brillo').setDepth(depth);
      this.lighting.add(item, at);
      this.sprites.set(id, { key: keyOf(at), item, shine });
    }
  }

  /** Retira los que ya no están, o ya no están así. */
  keep(items: Placement[]): void {
    const keys = new Map(items.map((i) => [i.id, keyOf(i)]));
    for (const [id, { key, item, shine }] of this.sprites) {
      if (keys.get(id) === key) continue;
      rest(this.scene, item);
      item.destroy();
      shine.destroy();
      this.sprites.delete(id);
    }
  }

  /** Se ha tocado: da un saltito. */
  bounce(id: string): void {
    const sprite = this.sprites.get(id);
    if (!sprite) return;
    hop(this.scene, sprite.item);
    sounds.play('toque');
  }

  /** Lo que rodea su resplandor. */
  light(id: string): Lit | undefined {
    const sprite = this.sprites.get(id);
    return sprite && lightOf(sprite.item);
  }

  animate(time: number): void {
    for (const { shine } of this.sprites.values()) shine.setVisible(time % 1.2 < 0.6);
  }
}

const keyOf = ({ x, y, look }: Placement) => `${x},${y},${look}`;
