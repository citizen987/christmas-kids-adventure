/** Estrella que señala la puerta por la que hay que ir, tras pedir ayuda dos veces. */
import type * as Phaser from 'phaser';
import type { Session } from '../logic/session.ts';
import { calm } from '../motion.ts';

/** Por encima de muebles y personajes. */
const DEPTH = 9_000;
/** Altura sobre el umbral: a media puerta, sin tapar su letrero. */
const LIFT = 14;

export class Beacon {
  private readonly star: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, private readonly session: Session) {
    this.glow = scene.add.image(0, 0, 'atlas', 'efecto/resplandor').setDepth(DEPTH - 1).setBlendMode('ADD');
    this.star = scene.add.image(0, 0, 'atlas', 'efecto/guia').setDepth(DEPTH);
    this.refresh();
  }

  /** Basta con hacerlo cuando pasa algo. */
  refresh(): void {
    const at = this.session.beacon;
    for (const image of [this.star, this.glow]) image.setVisible(!!at);
    if (at) {
      this.star.setPosition(at.x, at.y - LIFT);
      this.glow.setPosition(at.x, at.y - LIFT);
    }
  }

  animate(time: number): void {
    if (!this.star.visible || calm.matches) return;
    this.star.setOrigin(0.5, 0.5 + Math.round(Math.sin(time * 4) * 2) / this.star.height);
    this.glow.setAlpha(0.7 + 0.3 * Math.sin(time * 4));
  }
}
