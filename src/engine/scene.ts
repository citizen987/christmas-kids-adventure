/** El escenario en pantalla: coloca los dibujos, los mueve y convierte los toques en objetivos. */
import * as Phaser from 'phaser';
import { frames, url as atlasUrl } from 'virtual:atlas';
import backgroundUrl from '../../assets/graficos/escenario.png';
import { facingFor, type Target } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import { Actor } from './actor.ts';
import { Ambient } from './ambient.ts';
import type { GameOptions } from './game.ts';
import { FurnitureSprites } from './furniture.ts';
import { ItemSprites } from './items.ts';
import { Breath } from './breath.ts';
import { Lighting } from './lighting.ts';
import { Snow } from './snow.ts';
import { Soundscape } from './soundscape.ts';

/** Tamaño mínimo de la zona táctil, en píxeles CSS. */
const MIN_TOUCH = 44;
/** Hasta esta distancia, un personaje que cambia de sitio va andando. */
const WALK_MAX = 150;

export class WorldScene extends Phaser.Scene {
  private hero!: Actor;
  private readonly actors = new Map<string, Actor>();
  private readonly bubbles = new Map<string, Phaser.GameObjects.Image>();
  furniture!: FurnitureSprites;
  private items!: ItemSprites;
  private lighting!: Lighting;
  readonly ambient = new Ambient();
  soundscape!: Soundscape;
  private snow!: Snow;
  private breath!: Breath;
  private marker!: Phaser.GameObjects.Image;
  private clock = 0;
  /** Algo ha cambiado de sitio. Se enseña al acabar el diálogo, para que se vea. */
  private outdated = false;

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
    this.lighting = new Lighting(this, session.world);
    this.items = new ItemSprites(this, this.lighting);
    this.furniture = new FurnitureSprites(this, session, this.options.using, this.lighting, this.ambient);
    for (const c of session.world.map.characters) {
      const actor = new Actor(this, c, c.facing ?? 'down');
      this.actors.set(c.id, actor);
      this.lighting.add(actor.sprite, c);
      const bubble = this.add.image(actor.sprite.x, 0, 'atlas', 'efecto/globo').setDepth(10_000);
      this.bubbles.set(c.id, bubble);
    }
    this.items.sync(session.itemsInWorld);
    this.hero = new Actor(this, { id: session.state.hero, ...session.position }, session.state.facing);
    this.soundscape = new Soundscape(session);
    this.snow = new Snow(this, session.world, this.lighting);
    this.breath = new Breath(this, session.world);
    this.marker = this.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.tap(pointer));
    this.lighting.update(session.state.pos, Infinity);
    this.follow();
    this.onReady();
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

  /** Lo más cercano al dedo gana, y personajes y objetos van antes que muebles. Las zonas táctiles nunca bajan de 44 px. */
  private targetAt(x: number, y: number): Target {
    const { session } = this.options;
    const using = this.options.using();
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
    for (const [id, actor] of this.actors) if (actor.visible) consider(actor.sprite.x, actor.sprite.y - actor.tall / 2, actor.tall, { kind: 'character', id, using });
    for (const item of session.itemsInWorld) consider(item.x, item.y - 8, 16, { kind: 'item', id: item.id, using });
    if (best.kind !== 'floor') return best;
    return this.furniture.at(x, y, min) ?? best;
  }

  update(_time: number, delta: number): void {
    const { session, speed, frozen, paused, onEvents } = this.options;
    if (!this.hero) return;
    if (paused()) return this.soundscape.quiet();
    const seconds = Math.min(delta, 100) / 1000;
    this.clock += seconds;
    this.breathe(seconds);
    this.soundscape.listen(seconds, frozen());
    if (frozen()) {
      for (const actor of [this.hero, ...this.actors.values()]) actor.animate(this.clock, false);
      return;
    }
    // Con el juego en marcha no hay ninguna conversación abierta.
    if (this.outdated) this.showChanges();
    else for (const actor of this.actors.values()) actor.settle();
    const walking = session.moving;
    const events = session.update(seconds, speed());
    this.hero.place(session.position);
    this.lighting.update(session.state.pos, seconds);
    this.hero.facing = session.state.facing;
    this.soundscape.move(this.hero.animate(this.clock, walking && session.moving));

    for (const event of events) {
      if (event.type === 'gained') this.items.keep(session.itemsInWorld);
      if (event.type === 'changed') this.outdated = true;
      const actor = event.type === 'scene' && event.id && this.actors.get(event.id);
      if (actor) {
        actor.facing = facingFor(this.hero.sprite.x - actor.sprite.x, this.hero.sprite.y - actor.sprite.y);
      }
    }
    for (const actor of this.actors.values()) actor.animate(this.clock, actor.advance(seconds));
    if (events.length) this.furniture.refresh();
    this.follow();
    if (events.length) onEvents(events);
  }

  /** Lo que sigue en marcha aunque alguien esté hablando. */
  private breathe(seconds: number): void {
    const { talks } = this.options.session.state;
    const bob = Math.round(Math.sin(this.clock * 4));
    for (const [id, bubble] of this.bubbles) {
      const { sprite, tall, visible } = this.actors.get(id)!;
      bubble.setVisible(visible && !talks[id]).setPosition(sprite.x, sprite.y - tall - 7 + bob);
    }
    this.furniture.animate(this.clock);
    this.items.animate(this.clock);
    const view = this.cameras.main.worldView;
    this.ambient.animate(this.clock, view);
    this.snow.update(seconds, view);
    this.breath.update(this.clock, this.hero, this.actors.values());
  }

  private showChanges(): void {
    const { session } = this.options;
    this.outdated = false;
    this.furniture.sync();
    this.items.sync(session.itemsInWorld);
    for (const c of session.world.map.characters) {
      const actor = this.actors.get(c.id)!;
      const at = { x: actor.sprite.x, y: actor.sprite.y - 3 };
      actor.goTo(c, Math.hypot(c.x - at.x, c.y - at.y) <= WALK_MAX && session.world.clearLine(at, c, true));
      this.lighting.add(actor.sprite, c);
    }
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
