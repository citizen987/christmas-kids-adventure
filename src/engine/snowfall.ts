/** La nieve que se desprende de un árbol o un seto al tocarlo: cae a puñados y levanta polvo al llegar al suelo. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { calm } from '../motion.ts';
import type { Dust } from './dust.ts';

const FLAKES = 22;
const MAX = 90;
const GRAVITY = 190;
/** Lo que tarda en soltarse el último copo: la de arriba cae antes y arrastra a la de abajo. */
const SPREAD = 0.45;
/** Uno de cada tantos deja su nubecilla. */
const PUFF_EVERY = 4;
/** De los grandes a los pequeños: que se lea como nieve amontonada y no como la que nieva. */
const LOOKS = ['copo_3', 'nieve_1', 'copo_2', 'copo_3', 'copo_1'] as const;

interface Flake { image: Phaser.GameObjects.Image; wait: number; speed: number; drift: number; floor: number; puff: boolean }

export class Snowfall {
  private readonly flakes: Flake[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly dust: Dust) {}

  /** `from`: puntos del dibujo de donde se suelta. `foot`: donde se apoya. */
  drop(from: (part: number) => Point, foot: Point): void {
    if (calm.matches || this.flakes.length + FLAKES > MAX) return;
    for (let i = 0; i < FLAKES; i++) {
      const part = i / FLAKES;
      const { x, y } = from(part);
      const image = this.scene.add.image(x, y, 'atlas', `efecto/${LOOKS[i % LOOKS.length]}`).setDepth(foot.y + 1).setVisible(false);
      this.flakes.push({ image, wait: part * SPREAD, speed: 0, drift: (x - foot.x) * 0.25, floor: foot.y - 2 + Math.random() * 7, puff: i % PUFF_EVERY === 0 });
    }
  }

  update(seconds: number): void {
    for (let i = this.flakes.length - 1; i >= 0; i--) {
      const flake = this.flakes[i];
      flake.wait -= seconds;
      if (flake.wait > 0) continue;
      const { image, floor, puff, drift } = flake;
      flake.speed += GRAVITY * seconds;
      image.setVisible(true).setPosition(image.x + drift * seconds, image.y + flake.speed * seconds);
      if (image.y < floor) continue;
      if (puff) this.dust.raise({ x: image.x, y: floor }, Math.sign(drift) || 1);
      image.destroy();
      this.flakes.splice(i, 1);
    }
  }
}
