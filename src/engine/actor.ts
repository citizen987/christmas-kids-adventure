/** Un personaje en pantalla: dibujo, sombra, pasos, respiración, gestos al hablar, paseos y cambios de sitio. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import type { Facing, Placement, Point } from '../logic/types.ts';
import type { Box } from '../logic/view/framing.ts';
import { facingFor, follow } from '../logic/world/facing.ts';
import { Stroll } from '../logic/world/stroll.ts';
import { calm } from '../motion.ts';
import { hop } from './hop.ts';
import { Rim } from './rim.ts';
import { Skate } from './skate.ts';

const STEP_SECONDS = 0.14;
const WALK_SPEED = 80;
const FADE_SECONDS = 0.25;
/** Fotogramas de cada vista. El orden lo pone `assets/scripts/personajes/posturas.mjs`. */
const [STILL, STEP_A, STEP_B, BLINK, INHALE, TALK_A, TALK_B] = [0, 1, 2, 3, 4, 5, 6];
/** Un ciclo tranquilo: parpadear, soltar el aire y volver a cogerlo. */
const CYCLE = 3.4;
const BLINK_SECONDS = 0.13;
const INHALE_AT = [1.6, 3] as const;
const TALK_SECONDS = 0.2;
const WAG_SECONDS = 0.13;
/** De cada tantos segundos, los que mueve la cola. */
const WAG_BURST = [2.6, 1.7] as const;
/** A esta distancia del protagonista, quien ha hablado con él vuelve a lo suyo. */
const GONE = 46;
/** A esta, un animal se alegra de verlo; y a la otra, deja de pasear y vuelve a su sitio. */
const HAPPY = 60;
const COMPANY = 85;
/** Aire que se deja alrededor al encuadrarlo. */
const AIR = 5;
/** Media anchura del cuerpo. */
const HALF = 9;

export class Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly rim: Rim;
  private readonly blinkOffset: number;
  /** Cómo tiene que acabar, si está cambiando. */
  private next: Placement | null = null;
  private walks = false;
  /** Pie que está en el aire al andar. */
  private foot = 0;
  private look: string;
  /** Cómo se mueve por el hielo, si es de los que patinan. */
  readonly skate = new Skate();
  /** Su sitio, cómo mira en él y si pasea. */
  home: Placement;
  /** Está vuelto hacia el protagonista, tras hablar con él. */
  private attending = false;
  /** Se le ha tocado y espera a que llegue el protagonista. */
  private waiting = false;
  private happy = false;
  private stroll?: Stroll;
  private strolling = false;

  private discovered: boolean;

  /** `known`: ¿se ha estado ya donde está? Si no, no se enseña. `clear`: ¿puede pasear de un punto a otro? */
  constructor(private readonly scene: Phaser.Scene, at: Placement, public facing: Facing, known = true, private readonly clear: (from: Point, to: Point) => boolean = () => false) {
    this.discovered = known;
    this.look = at.look ?? at.id;
    this.home = at;
    this.roam();
    this.shadow = scene.add.image(at.x, at.y, 'atlas', 'efecto/sombra_pies');
    this.sprite = scene.add.sprite(at.x, at.y, 'atlas', `personaje/${this.look}/down/0`).setOrigin(0.5, 1);
    this.rim = new Rim(scene, this.sprite);
    this.blinkOffset = at.x * 0.023 + at.y * 0.038;
    this.place(at);
    this.fade(at.hidden ? 0 : 1);
  }

  /** Lo que se atenúa con la luz de la estancia. */
  get lit(): (Phaser.GameObjects.Image | Phaser.GameObjects.Sprite)[] {
    return [this.sprite, this.rim.image];
  }

  /** Altura real del personaje, sin el margen vacío de su dibujo. */
  get tall(): number {
    return this.sprite.height - frames[`personaje/${this.look}/down/0`].top;
  }

  /** Lo que tiene que verse de él, con algo de aire. `above`: lo que lleva sobre la cabeza. */
  box(above = AIR): Box {
    const { x, y, width } = this.sprite;
    const top = this.tall + above;
    return { x: x - width / 2, y: y - top, w: width, h: top + AIR };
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

  /** Se vuelve hacia quien le habla, y así se queda hasta que se vaya. */
  attend({ x, y }: Point): void {
    this.facing = facingFor(x - this.sprite.x, y - this.sprite.y);
    this.attending = true;
  }

  /** Responde al dedo: da un saltito. */
  hop(): void {
    hop(this.scene, this.sprite);
  }

  /** ¿Va hacia él el protagonista? Mientras tanto lo espera, siguiéndolo con la mirada. */
  set called(called: boolean) {
    if (called === this.waiting) return;
    this.waiting = called;
    // Si ha llegado, ya hablan; si se ha ido a otra parte, vuelve a lo suyo.
    if (!called && !this.attending) this.settle();
  }

  /** ¿Está sobre él ese punto? */
  covers({ x, y }: Point): boolean {
    return Math.abs(x - this.sprite.x) <= HALF && y <= this.sprite.y && y >= this.sprite.y - this.tall;
  }

  /** Vuelve a mirar hacia donde solía. */
  private settle(): void {
    this.facing = this.home.facing ?? 'down';
    this.attending = false;
  }

  /** Hace su vida según lo cerca que ande el protagonista. Devuelve si va andando. */
  live(seconds: number, hero: Point): boolean {
    if (this.next) return this.advance(seconds);
    this.brighten(seconds);
    const gap = Math.hypot(hero.x - this.sprite.x, hero.y - this.sprite.y);
    this.happy = !!this.home.wags && (this.waiting || gap < HAPPY);
    if (this.attending && gap > GONE) this.settle();
    const walks = this.wander(seconds, this.attending || this.waiting || gap < COMPANY);
    if (this.waiting && !walks && !this.home.touched?.still) this.facing = follow(this.facing, hero.x - this.sprite.x, hero.y - this.sprite.y);
    return walks;
  }

  /** Pasea, si es de los que pasean. Con compañía vuelve a su sitio. Devuelve si va andando. */
  private wander(seconds: number, company: boolean): boolean {
    if (!this.stroll || calm.matches || !this.visible) return false;
    const by = this.stroll.update(seconds, company);
    if (by) {
      this.place(this.stroll.at);
      this.facing = facingFor(by.x, by.y);
      this.strolling = true;
    } else if (this.strolling) {
      this.strolling = false;
      this.settle();
    }
    return !!by;
  }

  private roam(): void {
    const { x, y, roams } = this.home;
    this.stroll = roams ? new Stroll({ x, y }, roams, (to) => this.clear({ x, y }, to)) : undefined;
  }

  /** Cambia de sitio: andando en línea recta o, si no puede, desvaneciéndose para aparecer allí. */
  goTo(next: Placement, walks: boolean): void {
    const { home } = this;
    this.home = next;
    // Lo de casi todos cuando algo cambia: siguen donde estaban, y atentos a quien les hablaba.
    if (!this.next && this.visible && !next.hidden && next.x === home.x && next.y === home.y && (next.look ?? next.id) === this.look && next.facing === home.facing && next.roams === home.roams) return;
    this.next = next;
    this.stroll = undefined;
    this.walks = walks;
    // Quien va andando cambia de postura al echar a andar, no al llegar.
    if (walks && this.visible && !next.hidden) this.look = next.look ?? next.id;
  }

  /** Avanza hacia su nuevo sitio. Devuelve si va andando. */
  private advance(seconds: number): boolean {
    const next = this.next!;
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
    this.roam();
    return false;
  }

  /** Termina de aparecer, si estaba en ello. También mientras se habla. */
  brighten(seconds: number): void {
    if (!this.next && this.visible && this.sprite.alpha < 1) this.fade(this.sprite.alpha + seconds / FADE_SECONDS);
  }

  private fade(alpha: number): void {
    const value = Math.min(1, Math.max(0, alpha));
    for (const image of [this.sprite, this.shadow]) image.setAlpha(value).setVisible(value > 0 && this.discovered);
  }

  /** Devuelve si acaba de apoyar un pie. */
  animate(time: number, walking: boolean, talking = false): boolean {
    if (!talking && this.skate.on && `personaje/${this.look}_patinando/down/0` in frames) {
      this.show(`${this.look}_patinando`, this.skate.pose);
      return this.skate.pushed;
    }
    const n = this.pose(time, walking, talking);
    this.show(this.look, n);
    const step = walking && n !== STILL && n !== this.foot;
    this.foot = walking ? n : 0;
    return step;
  }

  private show(look: string, n: number): void {
    const view = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
    this.sprite.setFrame(`personaje/${look}/${view}/${n}`).setFlipX(this.facing === 'left');
    this.rim.follow(!this.home.touched?.blends);
  }

  private pose(time: number, walking: boolean, talking: boolean): number {
    if (walking) return [STEP_A, STILL, STEP_B, STILL][Math.floor(time / STEP_SECONDS) % 4];
    const own = time + this.blinkOffset;
    if (!calm.matches) {
      if (talking) return Math.floor(time / TALK_SECONDS) % 2 ? TALK_B : TALK_A;
      if (this.happy && own % WAG_BURST[0] < WAG_BURST[1]) return Math.floor(time / WAG_SECONDS) % 2 ? TALK_B : TALK_A;
    }
    const moment = own % CYCLE;
    if (moment < BLINK_SECONDS) return BLINK;
    return !calm.matches && moment > INHALE_AT[0] && moment < INHALE_AT[1] ? INHALE : STILL;
  }
}
