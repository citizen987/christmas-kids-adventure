/** Vaho de quien está al aire libre: una nubecilla de vez en cuando. */
import type * as Phaser from 'phaser';
import type { World } from '../logic/world/world.ts';
import type { Actor } from './actor.ts';
import { calm } from '../motion.ts';

const EVERY = 3.8;
const LASTS = 1.3;
const ALPHA = 0.85;

export class Breath {
  private readonly puffs = new Map<Actor, Phaser.GameObjects.Image>();

  constructor(private readonly scene: Phaser.Scene, private readonly world: World) {}

  /** `hero` manda: si está dentro de casa, no se ve el de nadie. */
  update(time: number, hero: Actor, actors: Iterable<Actor>): void {
    const cold = !calm.matches && this.outside(hero);
    [hero, ...actors].forEach((actor, index) => {
      const t = ((time + index * 1.3) % EVERY) / LASTS;
      const seen = cold && t < 1 && actor.visible && actor.facing !== 'up' && this.outside(actor);
      const puff = this.puffs.get(actor);
      if (!seen) { puff?.setVisible(false); return; }
      const image = puff ?? this.scene.add.image(0, 0, 'atlas', 'efecto/vaho_1');
      this.puffs.set(actor, image);
      const { sprite, tall, facing } = actor;
      const side = facing === 'left' ? -1 : 1;
      const from = facing === 'down' ? 5 : 11;
      image.setFrame(`efecto/vaho_${t < 0.35 ? 1 : 2}`)
        .setPosition(Math.round(sprite.x + side * (from + t * 6)), Math.round(sprite.y - tall * 0.56 - t * 4))
        .setDepth(sprite.depth + 0.2).setAlpha(ALPHA * (1 - t)).setVisible(true);
    });
  }

  private outside({ sprite }: Actor): boolean {
    return this.world.isOpen({ x: sprite.x, y: sprite.y - 3 });
  }
}
