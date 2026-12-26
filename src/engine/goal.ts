/** Adónde va el protagonista: un aro alrededor de quien o de lo que se ha tocado, o una marca en el suelo. Dura hasta que llega. */
import type * as Phaser from 'phaser';
import type { Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import { itemDepth } from '../logic/world/things.ts';
import { calm } from '../motion.ts';
import type { Actor } from './actor.ts';

/** Segundos que tarda el aro en abrirse, y lo mismo en cerrarse. */
const BEAT = 0.35;
const FADE_MS = 300;

export class Goal {
  private readonly ring: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene, private readonly session: Session, private readonly actors: ReadonlyMap<string, Actor>) {
    this.ring = scene.add.image(0, 0, 'atlas', 'efecto/aro_1').setVisible(false);
    this.mark = scene.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
  }

  /** Se acaba de tocar algo, y se irá hasta `at`. */
  set(at: Point): void {
    this.scene.tweens.killTweensOf(this.mark);
    this.mark.setPosition(at.x, at.y).setAlpha(1).setScale(1).setVisible(!this.chosen);
  }

  update(time: number): void {
    const { ring, mark, chosen, session } = this;
    ring.setVisible(!!chosen);
    if (chosen) ring.setPosition(Math.round(chosen.x), Math.round(chosen.y)).setDepth(chosen.depth).setFrame(`efecto/aro_${!calm.matches && Math.floor(time / BEAT) % 2 ? 2 : 1}`);
    if (mark.visible && !session.heading && !this.scene.tweens.isTweening(mark)) {
      this.scene.tweens.add({ targets: mark, alpha: 0, scale: 0.5, duration: FADE_MS, onComplete: () => mark.setVisible(false) });
    }
  }

  /** Los pies de quien se ha tocado, o la base del objeto. Los muebles son demasiado grandes para un aro: llevan la marca. */
  private get chosen(): (Point & { depth: number }) | undefined {
    const { heading, world, itemsInSight } = this.session;
    if (heading?.kind === 'character') {
      const actor = this.actors.get(heading.id);
      return actor?.visible ? { x: actor.sprite.x, y: actor.sprite.y - 3, depth: actor.sprite.depth - 0.4 } : undefined;
    }
    const item = heading?.kind === 'item' ? itemsInSight.find((i) => i.id === heading.id) : undefined;
    return item && { x: item.x, y: item.y - 3, depth: itemDepth(item, world.map.furniture, world.furnitureDefs) - 0.1 };
  }
}
