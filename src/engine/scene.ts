/** El escenario en pantalla: coloca los dibujos, los mueve y responde a los gestos. */
import * as Phaser from 'phaser';
import { frames, url as atlasUrl } from 'virtual:atlas';
import surroundingsUrl from '../../assets/graficos/alrededores.png';
import backgroundUrl from '../../assets/graficos/escenario.png';
import type { Target } from '../logic/session.ts';
import type { Facing, Point } from '../logic/types.ts';
import type { Shot } from '../logic/view/camera.ts';
import type { Box } from '../logic/view/framing.ts';
import { itemDepth } from '../logic/world/things.ts';
import { Actor } from './actor.ts';
import { Ambient } from './ambient.ts';
import { Beacon } from './beacon.ts';
import { Breath } from './breath.ts';
import { Dust } from './dust.ts';
import { drawFence } from './fence.ts';
import { Fugitive } from './fugitive.ts';
import type { GameOptions } from './game.ts';
import { FurnitureSprites } from './furniture.ts';
import { ItemSprites } from './items.ts';
import { Lens } from './lens.ts';
import { Lighting } from './lighting.ts';
import { Snow } from './snow.ts';
import { Snowfall } from './snowfall.ts';
import { Soundscape } from './soundscape.ts';
import { Robin } from './robin.ts';
import { Sparks } from './sparks.ts';
import { targetAt, touchables } from './targets.ts';
import { Through } from './through.ts';
import { listenTouches } from './touch.ts';

/** Hasta esta distancia, un personaje que cambia de sitio va andando. */
const WALK_MAX = 150;
/** Lo que ocupa el bocadillo sobre la cabeza. */
const BUBBLE = 16;

export class WorldScene extends Phaser.Scene {
  private hero!: Actor;
  private readonly actors = new Map<string, Actor>();
  private readonly bubbles = new Map<string, Phaser.GameObjects.Image>();
  furniture!: FurnitureSprites;
  private items!: ItemSprites;
  private lighting!: Lighting;
  lens!: Lens;
  readonly ambient = new Ambient();
  soundscape!: Soundscape;
  private snow!: Snow;
  private breath!: Breath;
  private dust!: Dust;
  private snowfall!: Snowfall;
  private through!: Through;
  robin!: Robin;
  fugitives: Fugitive[] = [];
  sparks!: Sparks;
  beacon!: Beacon;
  private marker!: Phaser.GameObjects.Image;
  private clock = 0;
  /** Con quien, o con lo que, se está hablando. */
  private company?: Box;
  /** Algo ha cambiado de sitio. Se enseña al acabar el diálogo, para que se vea. */
  private outdated = false;

  constructor(private readonly options: GameOptions, private readonly onReady: () => void, private readonly onFail: () => void) {
    super('world');
  }

  preload(): void {
    this.load.once('loaderror', this.onFail);
    this.load.atlas('atlas', atlasUrl, { frames });
    this.load.image('background', backgroundUrl);
    this.load.image('surroundings', surroundingsUrl);
  }

  create(): void {
    const { session, parent, frozen, onFar, onGesture } = this.options;
    if (!this.textures.exists('atlas') || !this.textures.exists('background')) return;
    this.cameras.main.setBackgroundColor('#1c2440');
    const surroundings = this.add.image(session.world.width / 2, session.world.height / 2, 'surroundings').setDepth(-2);
    this.add.image(0, 0, 'background').setOrigin(0).setDepth(-2);
    this.lighting = new Lighting(this, session.world);
    this.items = new ItemSprites(this, this.lighting, (item) => itemDepth(item, session.world.map.furniture, session.world.furnitureDefs));
    this.dust = new Dust(this, session.world);
    this.snowfall = new Snowfall(this, this.dust);
    this.furniture = new FurnitureSprites(this, session, this.options.using, this.lighting, this.ambient, this.snowfall);
    drawFence(this, session.world, this.lighting);
    this.through = new Through(this, session, this.furniture);
    for (const c of session.world.map.characters) {
      const actor = new Actor(this, c, c.facing ?? 'down', session.discovered(c), (from, to) => session.world.isFree(to) && session.world.clearLine(from, to, true));
      this.actors.set(c.id, actor);
      this.lighting.add(actor.sprite, c);
      const bubble = this.add.image(actor.sprite.x, 0, 'atlas', 'efecto/globo').setDepth(10_000);
      this.bubbles.set(c.id, bubble);
    }
    this.items.sync(session.itemsInSight);
    this.hero = new Actor(this, { id: session.state.hero, ...session.position }, session.state.facing);
    this.soundscape = new Soundscape(session);
    this.snow = new Snow(this, session.world, this.lighting);
    this.breath = new Breath(this, session.world);
    this.sparks = new Sparks(this);
    this.beacon = new Beacon(this, session);
    this.robin = new Robin(this, session);
    this.fugitives = session.world.map.characters.filter((c) => c.flees && !c.hidden).map((c) => new Fugitive(this, session, c, this.dust, this.lighting));
    this.marker = this.add.image(0, 0, 'atlas', 'efecto/marca').setDepth(0).setVisible(false);
    this.lens = new Lens(this, { w: session.world.width, h: session.world.height }, (surroundings.height - session.world.height) / 2, onFar);
    const release = listenTouches(parent, {
      onTap: (at) => { if (!frozen()) this.tap(at); },
      onHold: (at) => { if (!frozen()) { this.point(at); onGesture('hold'); } },
      onDrag: (by) => { if (!frozen()) { this.lens.drag(by); onGesture('drag'); } },
      onRelease: (velocity) => { if (!frozen()) this.lens.fling(velocity); },
      onPinch: (pinch) => { if (!frozen()) { this.lens.pinch(pinch); onGesture('pinch'); } },
      // Aunque haya empezado una conversación: la vista no puede quedarse a medias.
      onPinchEnd: () => this.lens.pinchEnd(),
    });
    this.events.once('destroy', release);
    this.lighting.update(session.state.pos, Infinity);
    this.lens.update(0, this.shot);
    this.onReady();
  }

  /** Señala todo lo que se puede tocar. */
  private point(finger: Point): void {
    this.sparks.show(touchables({ session: this.options.session, actors: this.actors, furniture: this.furniture }), this.lens.worldAt(finger), this.lens.zoom);
  }

  private tap(finger: Point): void {
    this.sparks.clear();
    const { session, using } = this.options;
    const { lens, actors, furniture } = this;
    const point = lens.worldAt(finger);
    // Desde lejos todo es pequeño para el dedo: se va hasta allí y ya se tocará de cerca.
    const target: Target = lens.far ? { kind: 'floor', ...point } : targetAt(point, lens.zoom, { session, actors, furniture, using: using() });
    const at = session.tap(target);
    const touched = target.kind === 'furniture' ? target.index : target.kind === 'floor' && !lens.far ? furniture.drawnAt(point) : undefined;
    if (touched !== undefined) furniture.bounce(touched);
    if (!lens.far) this.robin.startle(point, lens.zoom, touched === undefined ? undefined : session.world.map.furniture[touched]);
    lens.comeBack();
    this.tweens.killTweensOf(this.marker);
    this.marker.setPosition(at.x, at.y).setVisible(true).setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.marker, alpha: 0, scale: 0.5, duration: 600 });
  }

  update(_time: number, delta: number): void {
    const { session, speed, frozen, paused, speaking, onEvents } = this.options;
    if (!this.hero) return;
    if (paused()) return this.soundscape.quiet();
    const seconds = Math.min(delta, 100) / 1000;
    this.clock += seconds;
    this.breathe(seconds);
    this.soundscape.listen(seconds, frozen());
    if (frozen()) {
      const speaker = speaking();
      this.hero.animate(this.clock, false, speaker === session.state.hero);
      for (const [id, actor] of this.actors) {
        actor.animate(this.clock, false, speaker === id);
        actor.brighten(seconds);
      }
      this.lens.update(seconds, this.shot);
      return;
    }
    // Con el juego en marcha no hay ninguna conversación abierta.
    this.company = undefined;
    if (this.outdated) this.showChanges();
    const walking = session.moving;
    const events = session.update(seconds, speed());
    this.hero.place(session.position);
    this.lighting.update(session.state.pos, seconds);
    this.hero.facing = session.state.facing;
    this.soundscape.move(this.walk(this.hero, walking && session.moving));

    for (const event of events) {
      if (event.type === 'gained') this.items.keep(session.itemsInSight);
      if (event.type === 'changed') this.outdated = true;
      if (event.type === 'room' && event.first) this.discover();
      // Quien habla tiene que verse.
      if (event.type !== 'scene') continue;
      this.lens.comeBack();
      if (event.furniture !== undefined) this.company = this.furniture.box(event.furniture);
      const other = event.id && this.actors.get(event.id);
      if (!other) continue;
      other.attend(this.hero.sprite);
      this.company = other.box(BUBBLE);
    }
    for (const actor of this.actors.values()) this.walk(actor, actor.live(seconds, this.hero.sprite));
    if (events.length) {
      this.furniture.refresh();
      this.beacon.refresh();
    }
    this.lens.update(seconds, this.shot);
    if (events.length) onEvents(events);
  }

  /** Devuelve si acaba de pisar. */
  private walk(actor: Actor, walking: boolean): boolean {
    const step = actor.animate(this.clock, walking);
    if (walking) this.dust.follow(actor);
    return step;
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
    this.through.update(seconds, this.hero);
    this.items.animate(this.clock);
    this.beacon.animate(this.clock);
    const view = this.cameras.main.worldView;
    this.ambient.animate(this.clock, view);
    this.snow.update(seconds, view);
    this.breath.update(this.clock, this.hero, this.actors.values());
    this.dust.update(seconds);
    this.snowfall.update(seconds);
    this.robin.update(seconds);
    for (const fugitive of this.fugitives) fugitive.update(seconds);
    this.sparks.update(seconds);
  }

  /** Se entra por primera vez en una estancia: aparece quien está en ella y lo que se puede coger. */
  private discover(): void {
    const { session } = this.options;
    for (const c of session.world.map.characters) this.actors.get(c.id)!.known = session.discovered(c);
    // Si además algo ha cambiado de sitio, los objetos se colocan tras el diálogo, con el resto.
    if (!this.outdated) this.items.sync(session.itemsInSight);
  }

  private showChanges(): void {
    const { session } = this.options;
    this.outdated = false;
    this.furniture.sync();
    this.items.sync(session.itemsInSight);
    for (const c of session.world.map.characters) {
      const actor = this.actors.get(c.id)!;
      const at = { x: actor.sprite.x, y: actor.sprite.y - 3 };
      actor.known = session.discovered(c);
      actor.goTo(c, Math.hypot(c.x - at.x, c.y - at.y) <= WALK_MAX && session.world.clearLine(at, c, true));
      this.lighting.add(actor.sprite, c);
    }
  }

  /** Hacia dónde mira alguien. */
  facingOf(id: string): Facing | undefined {
    return this.actors.get(id)?.facing;
  }

  /** Lo que la cámara tiene que enseñar: el protagonista y, si habla con alguien, los dos. */
  private get shot(): Shot {
    return { main: this.hero.box(), other: this.company, covered: this.options.covered() };
  }
}
