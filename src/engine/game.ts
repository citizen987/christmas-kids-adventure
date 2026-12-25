/** Motor gráfico: dibuja la sesión con Phaser y convierte los toques en objetivos. */
import * as Phaser from 'phaser';
import { frames, url as atlasUrl } from 'virtual:atlas';
import backgroundUrl from '../../assets/graficos/escenario.png';
import { items as itemDefs } from '../content';
import type { GameEvent, Session, Target } from '../logic/session';
import type { Facing, Point } from '../logic/types';
import { facingFor } from '../logic/session';

/** Píxeles del escenario que se ven, más o menos, en el lado corto de la pantalla. */
const SHORT_SIDE = 215;
/** Tamaño mínimo de la zona táctil, en píxeles CSS. */
const MIN_TOUCH = 44;
const STEP_SECONDS = 0.14;
/** Para que un objeto se vea encima de la mesa en la que está. */
const ITEM_LIFT = 12;

/** Cuánto se oscurecen las zonas en las que no se está, y lo que tarda el cambio. */
const DIM = 0.33;
const DIM_SECONDS = 0.3;
const DIM_COLOR = 0x170f30;

export interface GameView {
  destroy(): void;
  /** Un punto del escenario en píxeles CSS de la pantalla. */
  screenOf(p: Point): Point;
}

export interface GameOptions {
  parent: HTMLElement;
  session: Session;
  speed: () => number;
  /** Mientras devuelva `true`, el mundo se queda quieto y no atiende toques. */
  frozen: () => boolean;
  onEvents: (events: GameEvent[]) => void;
}

/** Lienzo de pocos píxeles, ampliado un número entero de píxeles físicos: nítido y barato. */
function viewport() {
  const dpr = window.devicePixelRatio || 1;
  const { innerWidth: w, innerHeight: h } = window;
  const scale = Math.max(1, Math.round((Math.min(w, h) * dpr) / SHORT_SIDE));
  return { width: Math.ceil((w * dpr) / scale), height: Math.ceil((h * dpr) / scale), zoom: scale / dpr };
}

class Actor {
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

class WorldScene extends Phaser.Scene {
  private hero!: Actor;
  private readonly actors = new Map<string, Actor>();
  private readonly bubbles = new Map<string, Phaser.GameObjects.Image>();
  private readonly itemSprites = new Map<string, Phaser.GameObjects.Image[]>();
  private marker!: Phaser.GameObjects.Image;
  private clock = 0;
  /** Luz de cada zona: su velo sobre el fondo, lo que hay en ella y cuánto está atenuada (0 a 1). */
  private readonly zones = new Map<string, { veil: Phaser.GameObjects.Graphics; things: (Phaser.GameObjects.Image | Phaser.GameObjects.Sprite)[]; dim: number }>();

  constructor(private readonly options: GameOptions, private readonly onReady: () => void, private readonly onFail: () => void) {
    super('world');
  }

  preload(): void {
    this.load.once('loaderror', this.onFail);
    this.load.atlas('atlas', atlasUrl, { frames });
    this.load.image('background', backgroundUrl);
  }

  create(): void {
    const { session } = this.options;
    if (!this.textures.exists('atlas') || !this.textures.exists('background')) return;
    this.cameras.main.setBackgroundColor('#1c2440');
    this.add.image(0, 0, 'background').setOrigin(0).setDepth(-2);
    this.addZones();
    this.addFurniture();
    for (const c of session.world.characters) {
      const actor = new Actor(this, c.id, c, 'down');
      this.actors.set(c.id, actor);
      this.belongs(actor.sprite, c);
      const bubble = this.add.image(actor.sprite.x, 0, 'atlas', 'efecto/globo').setDepth(10_000);
      this.bubbles.set(c.id, bubble);
    }
    for (const item of session.itemsInWorld) {
      const { x, y } = item;
      const sprite = this.add.image(x, y - 8, 'atlas', itemDefs[item.id].sprite).setDepth(y + ITEM_LIFT);
      this.belongs(sprite, item);
      const shine = this.add.image(x + 6, y - 14, 'atlas', 'efecto/brillo').setDepth(y + ITEM_LIFT);
      this.itemSprites.set(item.id, [sprite, shine]);
    }
    this.hero = new Actor(this, session.state.hero, session.position, session.state.facing);
    this.marker = this.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.tap(pointer));
    this.light(Infinity);
    this.follow();
    this.onReady();
  }

  private addFurniture(): void {
    const { world } = this.options.session;
    for (const f of world.map.furniture) {
      // Lo plano (alfombras, cuadros) ya va pintado en el fondo; el resto se ordena por su base.
      const { flat, h } = world.furnitureDefs[f.type];
      if (flat === 'suelo' || flat === 'pared') continue;
      const image = this.add.image(f.x, f.y, 'atlas', `mueble/${f.type}`).setOrigin(0.5, 1).setDepth(f.y - h / 2);
      // Los marcos de las puertas nunca se atenúan: señalan las salidas.
      if (flat !== 'dintel') this.belongs(image, { x: f.x, y: f.y - 1 });
    }
  }

  private addZones(): void {
    for (const { id, rects } of this.options.session.world.map.zones) {
      const veil = this.add.graphics().setDepth(-1).fillStyle(DIM_COLOR, 1);
      for (const [x, y, w, h] of rects) veil.fillRect(x, y, w, h);
      this.zones.set(id, { veil, things: [], dim: 1 });
    }
  }

  private belongs(thing: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite, at: Point): void {
    this.zones.get(this.options.session.world.zoneAt(at) ?? '')?.things.push(thing);
  }

  /** Ilumina la zona en la que se está y atenúa las demás, con un fundido corto. */
  private light(seconds: number): void {
    const { world, state } = this.options.session;
    const here = world.roomAt(state.pos)?.zone;
    if (!here) return;
    for (const [id, zone] of this.zones) {
      const target = id === here ? 0 : 1;
      if (zone.dim === target && seconds !== Infinity) continue;
      const step = seconds / DIM_SECONDS;
      zone.dim = target > zone.dim ? Math.min(target, zone.dim + step) : Math.max(target, zone.dim - step);
      zone.veil.setAlpha(zone.dim * DIM);
      const mix = (light: number, dark: number) => Math.round(light * (1 - zone.dim * DIM) + dark * zone.dim * DIM);
      const tint = (mix(255, 0x17) << 16) | (mix(255, 0x0f) << 8) | mix(255, 0x60);
      for (const thing of zone.things) if (thing.active) thing.setTint(tint);
    }
  }

  private tap(pointer: Phaser.Input.Pointer): void {
    const { session, frozen } = this.options;
    if (frozen()) return;
    const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const target = this.targetAt(point.x, point.y);
    const at = session.tap(target);
    this.tweens.killTweensOf(this.marker);
    this.marker.setPosition(at.x, at.y).setVisible(true).setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.marker, alpha: 0, scale: 0.5, duration: 600 });
  }

  /** Lo más cercano al dedo gana; las zonas táctiles nunca bajan de 44 px. */
  private targetAt(x: number, y: number): Target {
    const { session } = this.options;
    const min = MIN_TOUCH / this.scale.zoom / 2;
    let best: Target = { kind: 'floor', x, y };
    let bestGap = Infinity;
    const consider = (cx: number, cy: number, height: number, target: Target) => {
      const inX = Math.abs(x - cx) <= Math.max(10, min);
      const inY = Math.abs(y - cy) <= Math.max(height / 2, min);
      const gap = Math.hypot(x - cx, y - cy);
      if (inX && inY && gap < bestGap) {
        best = target;
        bestGap = gap;
      }
    };
    for (const [id, actor] of this.actors) consider(actor.sprite.x, actor.sprite.y - actor.tall / 2, actor.tall, { kind: 'character', id });
    for (const item of session.itemsInWorld) consider(item.x, item.y - 8, 16, { kind: 'item', id: item.id });
    return best;
  }

  update(_time: number, delta: number): void {
    const { session, speed, frozen, onEvents } = this.options;
    if (!this.hero || frozen()) return;
    const seconds = Math.min(delta, 100) / 1000;
    this.clock += seconds;
    const walking = session.moving;
    const events = session.update(seconds, speed());
    this.hero.place(session.position);
    this.light(seconds);
    this.hero.facing = session.state.facing;
    this.hero.animate(this.clock, walking && session.moving);

    for (const event of events) {
      if (event.type === 'picked') this.itemSprites.get(event.id)?.forEach((s) => s.destroy());
      if (event.type === 'talk') {
        const actor = this.actors.get(event.id)!;
        actor.facing = facingFor(this.hero.sprite.x - actor.sprite.x, this.hero.sprite.y - actor.sprite.y);
      }
    }
    for (const actor of this.actors.values()) actor.animate(this.clock, false);
    const bob = Math.round(Math.sin(this.clock * 4));
    for (const [id, bubble] of this.bubbles) {
      const { sprite, tall } = this.actors.get(id)!;
      bubble.setVisible(!session.state.talks[id]).setPosition(sprite.x, sprite.y - tall - 7 + bob);
    }
    for (const parts of this.itemSprites.values()) parts[1].setVisible(this.clock % 1.2 < 0.6);
    this.follow();
    if (events.length) onEvents(events);
  }

  private follow(): void {
    const { world } = this.options.session;
    const camera = this.cameras.main;
    const axis = (center: number, view: number, size: number) =>
      Math.round(view >= size ? (size - view) / 2 : Phaser.Math.Clamp(center - view / 2, 0, size - view));
    const { x, y } = this.hero.sprite;
    camera.setScroll(axis(x, camera.width, world.width), axis(y - 12, camera.height, world.height));
  }

  screenOf(p: Point): Point {
    const camera = this.cameras.main;
    const rect = this.game.canvas.getBoundingClientRect();
    return {
      x: rect.left + (p.x - camera.scrollX) * this.scale.zoom,
      y: rect.top + (p.y - camera.scrollY) * this.scale.zoom,
    };
  }
}

export function startGame(options: GameOptions): Promise<GameView> {
  return new Promise((resolve, reject) => {
    const view = viewport();
    const scene = new WorldScene(
      options,
      () => resolve({ destroy, screenOf: (p) => scene.screenOf(p) }),
      () => { destroy(); reject(new Error('No se ha podido cargar el atlas')); },
    );
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: options.parent,
      width: view.width,
      height: view.height,
      zoom: view.zoom,
      pixelArt: true,
      roundPixels: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, activePointers: 1 },
      scale: { mode: Phaser.Scale.NONE },
      scene,
    });
    const resize = () => {
      const v = viewport();
      game.scale.setZoom(v.zoom);
      game.scale.resize(v.width, v.height);
    };
    window.addEventListener('resize', resize);
    function destroy() {
      window.removeEventListener('resize', resize);
      game.destroy(true);
    }
  });
}
