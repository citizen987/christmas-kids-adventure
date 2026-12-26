/** Objetos que se pueden coger: con halo y chispas, para que se vean antes que nada. */
import type * as Phaser from 'phaser';
import type { Placement } from '../logic/types.ts';
import { sounds } from '../audio/sounds.ts';
import { Glow, lightOf, type Lit } from './glow.ts';
import { hop, rest } from './hop.ts';
import type { Lighting } from './lighting.ts';
import { Shine } from './shine.ts';
import type { Silhouettes } from './silhouette.ts';

/** Fuerza del halo. Menos que la del resplandor de lo que se toca, que así se sigue notando. */
export const HALO = 0.75;

interface Shown { key: string; at: Placement; item: Phaser.GameObjects.Image; shine: Shine; halo: Glow }

export class ItemSprites {
  private readonly sprites = new Map<string, Shown>();

  constructor(private readonly scene: Phaser.Scene, private readonly lighting: Lighting, private readonly silhouettes: Silhouettes, private readonly depthOf: (item: Placement) => number) {}

  /** Deja en pantalla los de la lista, cada uno en su sitio. */
  sync(items: Placement[]): void {
    this.keep(items);
    for (const at of items) {
      const { id, x, y, look = id } = at;
      if (this.sprites.has(id)) continue;
      const depth = this.depthOf(at);
      const item = this.scene.add.image(x, y, 'atlas', `objeto/${look}`).setOrigin(0.5, 1).setDepth(depth);
      const shine = new Shine(this.scene, 'objeto', this.silhouettes.of(`objeto/${look}`), at, depth);
      this.lighting.add(item, at);
      this.sprites.set(id, { key: keyOf(at), at, item, shine, halo: new Glow(this.scene, this.silhouettes) });
    }
  }

  /** Retira los que ya no están, o ya no están así. */
  keep(items: Placement[]): void {
    const keys = new Map(items.map((i) => [i.id, keyOf(i)]));
    for (const [id, { key, item, shine, halo }] of this.sprites) {
      if (keys.get(id) === key) continue;
      rest(this.scene, item);
      item.destroy();
      shine.destroy();
      halo.destroy();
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

  /** Solo brillan los de la zona en la que se está. */
  animate(seconds: number, time: number): void {
    for (const { at, item, shine, halo } of this.sprites.values()) {
      const light = this.lighting.lightAt(at);
      shine.animate(time, light);
      halo.update(seconds, time, lightOf(item), light * HALO);
    }
  }
}

const keyOf = ({ x, y, look }: Placement) => `${x},${y},${look}`;
