/** Quien corre a esconderse, en pantalla: una bola que rueda. Sus reglas están en `logic/world/runaway.ts`. */
import type * as Phaser from 'phaser';
import { sounds } from '../audio/sounds.ts';
import type { Session } from '../logic/session.ts';
import type { Placement } from '../logic/types.ts';
import { Runaway } from '../logic/world/runaway.ts';
import { calm } from '../motion.ts';
import type { Dust } from './dust.ts';
import type { Lighting } from './lighting.ts';

/** Dibujos de una vuelta entera, y los píxeles que avanza en ella. */
const POSES = 6;
const TURN = 66;
const FADE_SECONDS = 0.2;
/** Píxeles entre una nubecilla y otra. */
const STRIDE = 12;

export class Fugitive {
  readonly runaway: Runaway;
  private readonly image: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private raised = 0;

  constructor(scene: Phaser.Scene, private readonly session: Session, private readonly who: Placement, private readonly dust: Dust, lighting: Lighting) {
    const { from, path } = who.flees!;
    // Si ya se ha estado en su escondite, no hay nada que esconder.
    this.runaway = new Runaway(from, session.discovered(who) ? [] : [...path, who]);
    this.shadow = scene.add.image(from.x, from.y, 'atlas', 'efecto/sombra_pies').setAlpha(0);
    this.image = scene.add.image(from.x, from.y, 'atlas', 'efecto/bola_1').setOrigin(0.5, 1).setAlpha(0);
    for (const thing of [this.image, this.shadow]) lighting.add(thing, from);
  }

  get visible(): boolean {
    return this.image.visible && this.image.alpha > 0;
  }

  update(seconds: number): void {
    const { session, runaway, who, image, shadow } = this;
    const { at, height, rolled } = runaway;
    const over = runaway.gone || calm.matches || session.discovered(who);
    if (!over && session.discovered(at) && runaway.update(seconds, session.position) === 'starts') sounds.playWorld(who.flees!.sound);
    else if (!over && runaway.running) runaway.update(seconds, session.position);
    // Al cruzar la puerta de donde aún no se ha entrado, deja de verse.
    const shown = !over && session.discovered(at);
    const alpha = over ? 0 : Math.min(1, Math.max(0, image.alpha + ((shown ? 1 : -1) * seconds) / FADE_SECONDS));
    const pose = ((Math.round((rolled / TURN) * POSES) % POSES) + POSES) % POSES;
    image.setFrame(`efecto/bola_${pose + 1}`).setPosition(Math.round(at.x), Math.round(at.y - height) + 4).setDepth(at.y).setAlpha(alpha).setVisible(alpha > 0);
    shadow.setPosition(at.x, at.y).setDepth(at.y - 0.5).setAlpha(alpha).setVisible(alpha > 0);
    if (shown && Math.abs(rolled - this.raised) > STRIDE) {
      this.raised = rolled;
      this.dust.raise(at, rolled < 0 ? 1 : -1);
    }
  }
}
