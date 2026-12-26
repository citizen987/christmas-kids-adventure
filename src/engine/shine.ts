/** Chispas sobre lo que se puede coger o tiene algo nuevo que decir. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { shinePlaces, shineSizes, type ShineKind } from '../logic/view/shine.ts';
import type { Art } from '../logic/world/cover.ts';
import { calm } from '../motion.ts';

/** Lado del dibujo de una chispa: todas miden igual, para crecer sin moverse. */
const SIDE = 13;

export class Shine {
  readonly places: readonly Point[];
  private readonly images: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, private readonly kind: ShineKind, art: Art, at: Point, depth: number) {
    this.places = shinePlaces(kind, art, at);
    this.images = this.places.map(({ x, y }) => scene.add.image(x, y, 'atlas', 'efecto/chispa_1').setOrigin(Math.floor(SIDE / 2) / SIDE).setDepth(depth).setVisible(false));
  }

  animate(time: number, alpha: number): void {
    // Cada cosa, a su aire: si todas brillaran a la vez, parecería una alarma.
    const { x, y } = this.places[0];
    const sizes = shineSizes(this.kind, time + x * 0.37 + y * 0.23, calm.matches);
    this.images.forEach((image, i) => {
      image.setVisible(sizes[i] > 0 && alpha > 0).setAlpha(alpha);
      if (sizes[i]) image.setFrame(`efecto/chispa_${sizes[i]}`);
    });
  }

  destroy(): void {
    for (const image of this.images) image.destroy();
  }
}
