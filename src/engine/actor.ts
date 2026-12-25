/** Un personaje en pantalla: dibujo, sombra, pasos, parpadeo y cambios de sitio. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import { facingFor } from '../logic/session.ts';
import type { Facing, Placement, Point } from '../logic/types.ts';

const STEP_SECONDS = 0.14;
const WALK_SPEED = 80;
const FADE_SECONDS = 0.25;

export class Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly blinkOffset: number;
  /** Cómo tiene que acabar, si está cambiando. */
  private next: Placement | null = null;
  private walks = false;
  /** Pie que está en el aire al andar. */
  private foot = 0;
  private look: string;
  /** Hacia dónde mira cuando nadie le habla. */
  private rest?: Facing;

  private discovered: boolean;

  /** `known`: ¿se ha estado ya donde está? Si no, no se enseña. */
  constructor(scene: Phaser.Scene, at: Placement, public facing: Facing, known = true) {
    this.discovered = known;
    this.look = at.look ?? at.id;
    this.rest = at.facing;
    this.shadow = scene.add.image(at.x, at.y, 'atlas', 'efecto/sombra');
    this.sprite = scene.add.sprite(at.x, at.y, 'atlas', `personaje/${this.look}/down/0`).setOrigin(0.5, 1);
    this.blinkOffset = at.x * 0.023 + at.y * 0.038;
    this.place(at);
    this.fade(at.hidden ? 0 : 1);
  }

  /** Altura real del personaje, sin el margen vacío de su dibujo. */
  get tall(): number {
    return this.sprite.height - frames[`personaje/${this.look}/down/0`].top;
  }

  get visible(): boolean {
    return this.sprite.visible;
  }

  /** Al descubrirlo aparece poco a poco. */
  set known(known: boolean) {
    if (known === this.discovered) return;
    this.discovered = known;
    this.fade(Math.min(this.sprite.alpha, known ? 0.01 : 1));
  }

  place({ x, y }: Point): void {
    this.shadow.setPosition(x, y).setDepth(y - 0.5);
    this.sprite.setPosition(x, y + 3).setDepth(y);
  }

  /** Vuelve a mirar hacia donde solía, tras una conversación. */
  settle(): void {
    if (this.rest) this.facing = this.rest;
  }

  /** Cambia de sitio: andando en línea recta o, si no puede, desvaneciéndose para aparecer allí. */
  goTo(next: Placement, walks: boolean): void {
    this.next = next;
    this.rest = next.facing;
    this.walks = walks;
    // Quien va andando cambia de postura al echar a andar, no al llegar.
    if (walks && this.visible && !next.hidden) this.look = next.look ?? next.id;
  }

  /** Avanza hacia su nuevo sitio, si lo tiene. Devuelve si va andando. */
  advance(seconds: number): boolean {
    const { next } = this;
    if (!next) return this.brighten(seconds);
    const at = { x: this.sprite.x, y: this.sprite.y - 3 };
    const [dx, dy] = [next.x - at.x, next.y - at.y];
    const gap = Math.hypot(dx, dy);
    if (this.visible && (next.hidden || (gap > 0 && !this.walks))) {
      this.fade(this.sprite.alpha - seconds / FADE_SECONDS);
      return false;
    }
    const step = WALK_SPEED * seconds;
    if (this.visible && gap > step) {
      this.facing = facingFor(dx, dy);
      this.place({ x: at.x + (dx / gap) * step, y: at.y + (dy / gap) * step });
      return true;
    }
    this.look = next.look ?? next.id;
    this.place(next);
    this.settle();
    if (!next.hidden) this.fade(Math.max(this.sprite.alpha, 0.01));
    this.next = null;
    return false;
  }

  /** Termina de aparecer, si estaba en ello. También mientras se habla. */
  brighten(seconds: number): boolean {
    if (!this.next && this.visible && this.sprite.alpha < 1) this.fade(this.sprite.alpha + seconds / FADE_SECONDS);
    return false;
  }

  private fade(alpha: number): void {
    const value = Math.min(1, Math.max(0, alpha));
    for (const image of [this.sprite, this.shadow]) image.setAlpha(value).setVisible(value > 0 && this.discovered);
  }

  /** Devuelve si acaba de apoyar un pie. */
  animate(time: number, walking: boolean): boolean {
    let n = 0;
    if (walking) n = [1, 0, 2, 0][Math.floor(time / STEP_SECONDS) % 4];
    else if ((time + this.blinkOffset) % 3.4 < 0.13) n = 3;
    const view = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
    this.sprite.setFrame(`personaje/${this.look}/${view}/${n}`).setFlipX(this.facing === 'left');
    const step = walking && n > 0 && n !== this.foot;
    this.foot = walking ? n : 0;
    return step;
  }
}
