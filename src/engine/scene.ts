/** El escenario en pantalla: coloca los dibujos, los mueve y responde a los gestos. */
import * as Phaser from 'phaser';
import { frames, url as atlasUrl } from 'virtual:atlas';
import surroundingsUrl from '../../assets/graficos/alrededores.png';
import backgroundUrl from '../../assets/graficos/escenario.png';
import { sounds } from '../audio/sounds.ts';
import { haptics } from '../haptics/haptics.ts';
import { babble } from '../logic/sound/speech.ts';
import type { Target } from '../logic/session.ts';
import { BUBBLE } from '../logic/touchables.ts';
import type { Facing, Point } from '../logic/types.ts';
import type { Shot } from '../logic/view/camera.ts';
import type { Box } from '../logic/view/framing.ts';
import { itemDepth } from '../logic/world/things.ts';
import { calm } from '../motion.ts';
import { Actor } from './actor.ts';
import { Ambient } from './ambient.ts';
import { Beacon } from './beacon.ts';
import { Breath } from './breath.ts';
import { Dust } from './dust.ts';
import { drawFence } from './fence.ts';
import { Fugitive } from './fugitive.ts';
import type { GameOptions } from './game.ts';
import { Goal } from './goal.ts';
import { FurnitureSprites } from './furniture.ts';
import { ItemSprites } from './items.ts';
import { Lens } from './lens.ts';
import { Lighting } from './lighting.ts';
import { Scratches } from './scratches.ts';
import { Silhouettes } from './silhouette.ts';
import { Snow } from './snow.ts';
import { Snowfall } from './snowfall.ts';
import { Soundscape } from './soundscape.ts';
import { Robin } from './robin.ts';
import { Sparks } from './sparks.ts';
import { targetUnder, touchables } from './targets.ts';
import { Through } from './through.ts';
import { listenTouches } from './touch.ts';

/** Hasta esta distancia, un personaje que cambia de sitio va andando. */
const WALK_MAX = 150;
/** Letras por segundo del saludo de quien se toca: más despacio que al hablar, que es una sola palabra. */
const CALL_LETTERS = 18;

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
  private scratches!: Scratches;
  private snowfall!: Snowfall;
  private through!: Through;
  robin!: Robin;
  fugitives: Fugitive[] = [];
  sparks!: Sparks;
  beacon!: Beacon;
  goal!: Goal;
  private silhouettes!: Silhouettes;
  private clock = 0;
  /** Con quien, o con lo que, se está hablando. */
  private company?: Box;
  /** Algo ha cambiado de sitio. Se enseña al acabar el diálogo, para que se vea. */
  private outdated = false;
  /** Un mueble está cambiando a la vista, y los objetos esperan. */
  private uncovering = false;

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
    this.silhouettes = new Silhouettes(this);
    this.items = new ItemSprites(this, this.lighting, this.silhouettes, (item) => itemDepth(item, session.world.map.furniture, session.world.furnitureDefs));
    this.dust = new Dust(this, session.world);
    this.scratches = new Scratches(this);
    this.snowfall = new Snowfall(this, this.dust);
    this.furniture = new FurnitureSprites(this, session, this.options.using, this.lighting, this.ambient, this.snowfall, this.silhouettes);
    drawFence(this, session.world, this.lighting);
    const { silhouettes } = this;
    this.through = new Through(silhouettes, session, this.furniture);
    for (const c of session.world.map.characters) {
      const actor = new Actor(this, c, c.facing ?? 'down', session.discovered(c), (from, to) => session.world.isFree(to) && session.world.clearLine(from, to, true));
      this.actors.set(c.id, actor);
      for (const image of actor.lit) this.lighting.add(image, c);
      const bubble = this.add.image(actor.sprite.x, 0, 'atlas', 'efecto/globo').setDepth(10_000);
      this.bubbles.set(c.id, bubble);
    }
    this.items.sync(session.itemsInSight);
    this.hero = new Actor(this, { id: session.state.hero, ...session.position }, session.state.facing);
    this.soundscape = new Soundscape(session);
    this.snow = new Snow(this, session.world, this.lighting);
    this.breath = new Breath(this, session.world);
    this.sparks = new Sparks(this);
    this.beacon = new Beacon(this, session, this.furniture, silhouettes);
    this.robin = new Robin(this, session);
    this.fugitives = session.world.map.characters.filter((c) => c.flees && !c.hidden).map((c) => new Fugitive(this, session, c, this.dust, this.lighting));
    this.goal = new Goal(this, session, silhouettes, { actors: this.actors, items: this.items, furniture: this.furniture });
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

  private get drawn() {
    const { hero, actors, furniture, silhouettes, options: { session } } = this;
    return { session, hero, actors, furniture, silhouettes };
  }

  /** Señala todo lo que se puede tocar. */
  private point(finger: Point): void {
    if (!this.settle()) return;
    this.sparks.show(touchables(this.drawn), this.lens.worldAt(finger), this.lens.zoom);
  }

  private tap(finger: Point): void {
    if (!this.settle()) return;
    this.sparks.clear();
    const { session, using } = this.options;
    const { lens, actors, furniture } = this;
    const point = lens.worldAt(finger);
    // Desde lejos todo es pequeño para el dedo: se va hasta allí y ya se tocará de cerca.
    const target: Target = lens.far ? { kind: 'floor', ...point } : targetUnder(point, lens.zoom, this.drawn, using());
    if (target.kind === 'floor' && !lens.far && !session.moving && this.hero.covers(point)) return this.respond(session.state.hero, this.hero);
    const at = session.tap(target);
    if (target.kind === 'character') this.respond(target.id, actors.get(target.id)!);
    else if (target.kind !== 'floor') haptics.play('contesta');
    if (target.kind === 'item') this.items.bounce(target.id);
    const touched = target.kind === 'furniture' ? target.index : target.kind === 'floor' && !lens.far ? furniture.drawnAt(point) : undefined;
    if (touched !== undefined) furniture.bounce(touched);
    if (!lens.far) this.robin.startle(point, lens.zoom, touched === undefined ? undefined : session.world.map.furniture[touched]);
    lens.comeBack();
    this.goal.set(at);
  }

  /** Quien se ha tocado contesta al momento, aunque el protagonista aún esté lejos: un saltito y su voz o su sonido. */
  private respond(id: string, actor: Actor): void {
    actor.hop();
    haptics.play('contesta');
    const { voices, speech } = this.options.session.game.content.sounds;
    const sound = actor.home.touched?.sound;
    if (sound) sounds.playWorld(sound);
    else if (voices[id]) sounds.speak(id, babble(speech.call, voices[id], CALL_LETTERS));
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
      this.hero.skate.update(seconds, undefined);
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
    session.slides = !calm.matches;
    const events = session.update(seconds, speed());
    this.hero.place(session.position);
    this.lighting.update(session.state.pos, seconds);
    this.hero.facing = session.state.facing;
    this.hero.skate.update(seconds, session.skating, session.moving);
    this.scratches.follow(this.hero.skate, session.position);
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
      this.company = other.box(BUBBLE.height);
    }
    const { heading } = session;
    for (const [id, actor] of this.actors) actor.called = heading?.kind === 'character' && heading.id === id;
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
    if (actor.skate.on) {
      if (step) this.dust.scrape(actor, actor.skate.side);
    } else if (walking) this.dust.follow(actor);
    return step;
  }

  /** Lo que sigue en marcha aunque alguien esté hablando. */
  private breathe(seconds: number): void {
    const { state: { talks }, heading } = this.options.session;
    const bob = Math.round(Math.sin(this.clock * 4));
    for (const [id, bubble] of this.bubbles) {
      const { sprite, tall, visible } = this.actors.get(id)!;
      const chosen = heading?.kind === 'character' && heading.id === id;
      bubble.setVisible(visible && (chosen || !talks[id])).setPosition(sprite.x, sprite.y - tall - BUBBLE.above + bob);
    }
    this.goal.update(seconds, this.clock);
    this.furniture.animate(seconds, this.clock);
    this.uncover();
    this.through.update(seconds, this.hero);
    this.items.animate(seconds, this.clock);
    this.beacon.animate(seconds, this.clock);
    const view = this.cameras.main.worldView;
    this.ambient.animate(this.clock, view);
    this.snow.update(seconds, view);
    this.breath.update(this.clock, this.hero, this.actors.values());
    this.dust.update(seconds);
    this.scratches.update(seconds);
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
    if (!this.outdated && !this.furniture.changing) this.items.sync(session.itemsInSight);
  }

  /** ¿Falta por enseñar algo que ha cambiado, o está en ello? Para las pruebas. */
  get changing(): boolean {
    return this.outdated || this.furniture.changing;
  }

  /** Quien toca no espera: lo que está a medio cambiar se da por acabado. Devuelve `false` si ese toque no cuenta. */
  private settle(): boolean {
    if (!this.furniture.settle()) return false;
    this.uncover();
    return true;
  }

  /** Acabado el cambio de un mueble, se colocan los objetos. */
  private uncover(): void {
    if (!this.uncovering || this.furniture.changing) return;
    this.uncovering = false;
    this.items.sync(this.options.session.itemsInSight);
  }

  private showChanges(): void {
    const { session } = this.options;
    this.outdated = false;
    this.furniture.sync();
    // Lo que deja a la vista un mueble que cambia sale cuando ha acabado.
    this.uncovering = this.furniture.changing;
    if (!this.uncovering) this.items.sync(session.itemsInSight);
    for (const c of session.world.map.characters) {
      const actor = this.actors.get(c.id)!;
      const at = { x: actor.sprite.x, y: actor.sprite.y - 3 };
      actor.known = session.discovered(c);
      actor.goTo(c, Math.hypot(c.x - at.x, c.y - at.y) <= WALK_MAX && session.world.clearLine(at, c, true));
      for (const image of actor.lit) this.lighting.add(image, c);
    }
  }

  /** Hacia dónde mira alguien. */
  facingOf(id: string): Facing | undefined {
    return this.actors.get(id)?.facing;
  }

  /** ¿Está patinando el protagonista? Con los brazos aún abiertos al parar, también. */
  get skating(): boolean {
    return this.hero.skate.on;
  }

  /** ¿Está dando un saltito? */
  hopping(id: string): boolean {
    const sprite = (this.actors.get(id) ?? this.hero).sprite;
    return sprite.scaleY !== 1;
  }

  /** Lo que la cámara tiene que enseñar: el protagonista y, si habla con alguien, los dos. */
  private get shot(): Shot {
    return { main: this.hero.box(), other: this.company, covered: this.options.covered() };
  }
}
