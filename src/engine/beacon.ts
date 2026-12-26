/** Halo dorado en el marco de la puerta por la que hay que ir, tras pedir ayuda dos veces. */
import type * as Phaser from 'phaser';
import type { Session } from '../logic/session.ts';
import type { FurnitureSprites } from './furniture.ts';
import { Glow, type Lit } from './glow.ts';
import type { Silhouettes } from './silhouette.ts';

export class Beacon {
  private readonly halo: Glow;
  private door?: Lit;

  constructor(scene: Phaser.Scene, private readonly session: Session, private readonly furniture: FurnitureSprites, silhouettes: Silhouettes) {
    this.halo = new Glow(scene, silhouettes);
    this.refresh();
  }

  /** Basta con hacerlo cuando pasa algo. Si no hay puerta de por medio, ya se ve adónde ir. */
  refresh(): void {
    const at = this.session.beacon;
    this.door = at && this.furniture.doorAt(at);
  }

  animate(seconds: number, time: number): void {
    this.halo.update(seconds, time, this.door);
  }
}
