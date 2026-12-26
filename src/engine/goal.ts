/** Adónde va el protagonista: un resplandor en lo que se ha tocado o, si es el suelo, una marca. Dura hasta que llega. */
import type * as Phaser from 'phaser';
import type { Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import type { Actor } from './actor.ts';
import type { FurnitureSprites } from './furniture.ts';
import { Glow, lightOf, type Lit } from './glow.ts';
import type { ItemSprites } from './items.ts';
import type { Silhouettes } from './silhouette.ts';

const FADE_MS = 300;

interface Drawn { actors: ReadonlyMap<string, Actor>; items: ItemSprites; furniture: FurnitureSprites }

export class Goal {
  private readonly glow: Glow;
  private readonly mark: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene, private readonly session: Session, silhouettes: Silhouettes, private readonly drawn: Drawn) {
    this.glow = new Glow(scene, silhouettes);
    this.mark = scene.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
  }

  /** ¿Hay algo iluminado? */
  get lit(): boolean {
    return !!this.chosen;
  }

  /** Se acaba de tocar algo, y se irá hasta `at`. */
  set(at: Point): void {
    this.scene.tweens.killTweensOf(this.mark);
    this.mark.setPosition(at.x, at.y).setAlpha(1).setScale(1).setVisible(!this.chosen);
  }

  update(seconds: number, time: number): void {
    const { mark, session } = this;
    this.glow.update(seconds, time, this.chosen);
    if (mark.visible && !session.heading && !this.scene.tweens.isTweening(mark)) {
      this.scene.tweens.add({ targets: mark, alpha: 0, scale: 0.5, duration: FADE_MS, onComplete: () => mark.setVisible(false) });
    }
  }

  private get chosen(): Lit | undefined {
    const { session: { heading }, drawn: { actors, items, furniture } } = this;
    if (heading?.kind === 'furniture') return furniture.light(heading.index);
    if (heading?.kind === 'item') return items.light(heading.id);
    const actor = heading?.kind === 'character' ? actors.get(heading.id) : undefined;
    return actor?.visible ? lightOf(actor.sprite) : undefined;
  }
}
