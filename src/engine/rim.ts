/** Borde claro y fino por detrás de un personaje, para que se despegue del suelo. Lo dibuja `assets/scripts/atlas.mjs`, a partir de cada fotograma. */
import type * as Phaser from 'phaser';

/** Lo que sobresale por cada lado. */
const MARGIN = 1;

export class Rim {
  readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, private readonly sprite: Phaser.GameObjects.Sprite) {
    this.image = scene.add.image(sprite.x, sprite.y, 'atlas', `borde/${sprite.frame.name}`).setVisible(false);
  }

  /** Lo pone como está ahora el personaje, también a medio saltito. `shown`: quien se hace pasar por un mueble no lo lleva. */
  follow(shown: boolean): void {
    const { image, sprite } = this;
    const { x, y, depth, height, originY, scaleX, scaleY, flipX, alpha, visible } = sprite;
    image.setVisible(visible && shown);
    if (!image.visible) return;
    // Por detrás también del resplandor de lo que se toca.
    image.setFrame(`borde/${sprite.frame.name}`).setOrigin(0.5, (height * originY + MARGIN) / (height + MARGIN * 2))
      .setPosition(x, y).setDepth(depth - 0.1).setScale(scaleX, scaleY).setFlipX(flipX).setAlpha(alpha);
  }
}
