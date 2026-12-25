/** Motor gráfico: dibuja la sesión con Phaser y convierte los toques en objetivos. */
import * as Phaser from 'phaser';
import atlasUrl from '../../assets/graficos/atlas.png';
import atlasData from '../../assets/graficos/atlas.json';
import { items as itemDefs } from '../content';
import type { GameEvent, Session, Target } from '../logic/session';
import type { Facing, Point } from '../logic/types';
import { facingFor } from '../logic/session';

const TILE = 16;
/** Casillas que se ven, más o menos, en el lado corto de la pantalla. */
const TILES_SHORT_SIDE = 12;
/** Tamaño mínimo de la zona táctil, en píxeles CSS. */
const MIN_TOUCH = 44;
const STEP_SECONDS = 0.14;

export interface GameView {
  destroy(): void;
  /** Centro de una casilla en píxeles CSS de la pantalla. */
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

const feet = (p: Point) => ({ x: (p.x + 0.5) * TILE, y: (p.y + 1) * TILE - 2 });

/** Lienzo de pocos píxeles, ampliado un número entero de píxeles físicos: nítido y barato. */
function viewport() {
  const dpr = window.devicePixelRatio || 1;
  const { innerWidth: w, innerHeight: h } = window;
  const scale = Math.max(1, Math.round((Math.min(w, h) * dpr) / (TILES_SHORT_SIDE * TILE)));
  return { width: Math.ceil((w * dpr) / scale), height: Math.ceil((h * dpr) / scale), zoom: scale / dpr };
}

class Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly blinkOffset: number;

  constructor(scene: Phaser.Scene, readonly id: string, at: Point, public facing: Facing) {
    const { x, y } = feet(at);
    this.shadow = scene.add.image(x, y, 'atlas', 'efecto/sombra');
    this.sprite = scene.add.sprite(x, y + 2, 'atlas', `personaje/${id}/down/0`).setOrigin(0.5, 1);
    this.blinkOffset = at.x * 0.37 + at.y * 0.61;
    this.place(at);
  }

  place(at: Point): void {
    const { x, y } = feet(at);
    this.shadow.setPosition(x, y).setDepth(y - 1);
    this.sprite.setPosition(x, y + 2).setDepth(y);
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

  constructor(private readonly options: GameOptions, private readonly onReady: () => void, private readonly onFail: () => void) {
    super('world');
  }

  preload(): void {
    this.load.once('loaderror', this.onFail);
    this.load.atlas('atlas', atlasUrl, atlasData);
  }

  create(): void {
    const { session } = this.options;
    if (!this.textures.exists('atlas')) return;
    this.textures.get('atlas').setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.cameras.main.setBackgroundColor('#1c2440');
    this.drawGround();
    this.addFurniture();
    for (const c of session.world.characters) {
      const actor = new Actor(this, c.id, c, 'down');
      this.actors.set(c.id, actor);
      const bubble = this.add.image(actor.sprite.x, 0, 'atlas', 'efecto/globo').setDepth(10_000);
      this.bubbles.set(c.id, bubble);
    }
    for (const item of session.itemsInWorld) {
      const { x, y } = feet(item);
      const sprite = this.add.image(x, y - 8, 'atlas', itemDefs[item.id].sprite).setDepth(y + TILE);
      const shine = this.add.image(x + 6, y - 14, 'atlas', 'efecto/brillo').setDepth(y + TILE + 1);
      this.itemSprites.set(item.id, [sprite, shine]);
    }
    this.hero = new Actor(this, session.state.hero, session.position, session.state.facing);
    this.marker = this.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.tap(pointer));
    this.follow();
    this.onReady();
  }

  /** Suelo, muros y decoración plana van en una sola imagen: así solo se dibuja una pieza por fotograma. */
  private drawGround(): void {
    const { world } = this.options.session;
    const texture = this.textures.createCanvas('ground', world.width * TILE, world.height * TILE)!;
    // `texture.drawFrame` relee el lienzo entero en cada llamada: con 1650 casillas son segundos.
    const draw = (id: string, x: number, y: number) => {
      const f = this.textures.getFrame('atlas', id);
      texture.context.drawImage(
        f.source.image as CanvasImageSource, f.cutX, f.cutY, f.cutWidth, f.cutHeight, x * TILE, y * TILE, f.cutWidth, f.cutHeight,
      );
    };
    for (let y = 0; y < world.height; y++) {
      for (let x = 0; x < world.width; x++) {
        const def = world.tileAt(x, y)!;
        const part = def.wall ? (world.tileAt(x, y + 1)?.wall ? '_remate' : '_cara') : '';
        draw(`suelo/${def.tile}${part}`, x, y);
      }
    }
    for (const f of world.map.furniture) {
      if (world.furnitureDefs[f.type].flat) draw(`mueble/${f.type}`, f.x, f.y);
    }
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1);
  }

  private addFurniture(): void {
    const { world } = this.options.session;
    for (const f of world.map.furniture) {
      const def = world.furnitureDefs[f.type];
      if (def.flat) continue;
      const bottom = (f.y + def.h) * TILE;
      this.add.image(f.x * TILE, bottom, 'atlas', `mueble/${f.type}`).setOrigin(0, 1).setDepth(bottom - 3);
    }
  }

  private tap(pointer: Phaser.Input.Pointer): void {
    const { session, frozen } = this.options;
    if (frozen()) return;
    const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const target = this.targetAt(point.x, point.y);
    const destination = session.tap(target);
    const at = feet(destination);
    this.tweens.killTweensOf(this.marker);
    this.marker.setPosition(at.x, at.y - 2).setVisible(true).setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.marker, alpha: 0, scale: 0.5, duration: 600 });
  }

  /** Lo más cercano al dedo gana; las zonas táctiles nunca bajan de 44 px. */
  private targetAt(x: number, y: number): Target {
    const { session } = this.options;
    const min = MIN_TOUCH / this.scale.zoom / 2;
    let best: Target = { kind: 'floor', x: Math.floor(x / TILE), y: Math.floor(y / TILE) };
    let bestGap = Infinity;
    const consider = (sprite: Phaser.GameObjects.Image, target: Target) => {
      const c = sprite.getCenter();
      const inX = Math.abs(x - c.x!) <= Math.max(sprite.width / 2, min);
      const inY = Math.abs(y - c.y!) <= Math.max(sprite.height / 2, min);
      const gap = Math.hypot(x - c.x!, y - c.y!);
      if (inX && inY && gap < bestGap) {
        best = target;
        bestGap = gap;
      }
    };
    for (const [id, actor] of this.actors) consider(actor.sprite, { kind: 'character', id });
    for (const item of session.itemsInWorld) consider(this.itemSprites.get(item.id)![0], { kind: 'item', id: item.id });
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
      const { sprite } = this.actors.get(id)!;
      bubble.setVisible(!session.state.talks[id]).setPosition(sprite.x, sprite.y - sprite.height - 6 + bob);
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
    camera.setScroll(axis(x, camera.width, world.width * TILE), axis(y - 12, camera.height, world.height * TILE));
  }

  screenOf(p: Point): Point {
    const camera = this.cameras.main;
    const rect = this.game.canvas.getBoundingClientRect();
    return {
      x: rect.left + ((p.x + 0.5) * TILE - camera.scrollX) * this.scale.zoom,
      y: rect.top + ((p.y + 0.5) * TILE - camera.scrollY) * this.scale.zoom,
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
