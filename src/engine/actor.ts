/** Un personaje en pantalla: dibujo, sombra, pasos y parpadeo. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import type { Facing, Point } from '../logic/types.ts';

const STEP_SECONDS = 0.14;

export class Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly blinkOffset: number;

  constructor(scene: Phaser.Scene, readonly id: string, at: Point, public facing: Facing) {
    this.shadow = scene.add.image(at.x, at.y, 'atlas', 'efecto/sombra');
    this.sprite = scene.add.sprite(at.x, at.y, 'atlas', `personaje/${id}/down/0`).setOrigin(0.5, 1);
    this.blinkOffset = at.x * 0.023 + at.y * 0.038;
    this.place(at);
  }

  /** Altura real del personaje, sin el margen vacío de su dibujo. */
  get tall(): number {
    return this.sprite.height - frames[`personaje/${this.id}/down/0`].top;
  }

  place({ x, y }: Point): void {
    this.shadow.setPosition(x, y).setDepth(y - 0.5);
    this.sprite.setPosition(x, y + 3).setDepth(y);
  }

  animate(time: number, walking: boolean): void {
    let n = 0;
    if (walking) n = [1, 0, 2, 0][Math.floor(time / STEP_SECONDS) % 4];
    else if ((time + this.blinkOffset) % 3.4 < 0.13) n = 3;
    const view = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
    this.sprite.setFrame(`personaje/${this.id}/${view}/${n}`).setFlipX(this.facing === 'left');
  }
}
