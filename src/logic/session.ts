import type { Game } from './game.ts';
import type { GameState } from './save/state.ts';
import type { ConditionContext } from './story/conditions.ts';
import { EFFECTS, type StoryEvent } from './story/effects.ts';
import { nextLines, placeToShow } from './story/hints.ts';
import { Patience } from './story/patience.ts';
import type { Story } from './story/story.ts';
import type { Line, Scene } from './story/types.ts';
import type { Placement, Point } from './types.ts';
import { facingFor } from './world/facing.ts';
import { bend, Glide, type Skating } from './world/glide.ts';
import { Reach } from './world/pathfinding.ts';
import { groundAt } from './world/soundscape.ts';
import { Stands, type Subject } from './world/stand.ts';
import { defOf } from './world/things.ts';
import { firstDoor } from './world/way.ts';
import type { World } from './world/world.ts';

/** Cada cuántos píxeles se mira si se pisa hielo. */
const SLICE = 2;

/** `using`: objeto del inventario que se quiere usar sobre eso. `index`: posición del mueble en el mapa. */
export type Target =
  | { kind: 'floor'; x: number; y: number }
  | { kind: 'character'; id: string; using?: string }
  | { kind: 'item'; id: string; using?: string }
  | { kind: 'furniture'; index: number; using?: string };

/** `look`: el aspecto de quien habla al empezar la escena, si no es el de siempre. Lo que cambie con ella se nota en la siguiente. */
export type SpokenLine = Line & { look?: string };

export type GameEvent =
  | { type: 'room'; id: string; first: boolean }
  | { type: 'arrived' }
  /** Una escena del guion. `id` es el personaje al que se ha tocado, y `furniture`, el mueble. */
  | { type: 'scene'; id?: string; furniture?: number; lines: SpokenLine[] }
  | StoryEvent
  /** Se ha probado a usar un objeto, haya servido o no. */
  | { type: 'used'; id: string }
  /** Algo del escenario ha cambiado de sitio o de aspecto, ha aparecido o ya no está. */
  | { type: 'changed' }
  /** Lleva un rato sin avanzar. */
  | { type: 'stuck' }
  | { type: 'finished' };

/**
 * Una partida en marcha. No sabe nada de gráficos: recibe toques y tiempo,
 * y devuelve lo que ha pasado.
 */
export class Session {
  /** Posición exacta; `state.pos` es la misma, redondeada, y es la que se guarda. */
  readonly position: Point;
  /** Se sustituye por otro cuando algo cambia de sitio. */
  world: World;
  private readonly story: Story;
  private path: Point[] = [];
  private goal: Target | null = null;
  private room: string | undefined;
  private readonly patience: Patience;
  private readonly glide = new Glide();
  /** Hacia dónde se movía hace un momento. */
  private way: Point = { x: 0, y: 0 };
  /** Si no, el hielo se cruza a paso tranquilo: siempre a la misma velocidad y sin curvas. */
  slides = true;

  constructor(
    readonly game: Game,
    readonly state: GameState,
  ) {
    this.world = game.worldFor(state);
    this.story = game.storyFor(state.hero);
    this.patience = new Patience(game.content);
    this.position = { ...state.pos };
  }

  get moving(): boolean {
    return this.path.length > 0;
  }

  /** Cómo patina, si está cruzando el hielo. */
  get skating(): Skating | undefined {
    return this.moving ? this.glide.skating : undefined;
  }

  /** Lo que se ha tocado, mientras se va hacia ello. */
  get heading(): Target | undefined {
    return this.moving && this.goal ? this.goal : undefined;
  }

  get itemsInWorld(): Placement[] {
    return this.world.map.items.filter((i) => !i.hidden && !this.state.taken.includes(i.id));
  }

  /** ¿Se ha estado ya en la zona en la que está ese punto? En las demás no se enseña quién ni qué hay. */
  discovered(p: Point): boolean {
    const zone = this.world.roomAt(p)?.zone;
    return !zone || this.world.map.rooms.some((r) => r.zone === zone && this.state.visitedRooms.includes(r.id));
  }

  /** Objetos por coger que se pueden ver ya. */
  get itemsInSight(): Placement[] {
    return this.itemsInWorld.filter((i) => this.discovered(i));
  }

  /**
   * ¿Responde un mueble al tocarlo? `new` si tiene algo que aún no se ha visto. Las alfombras
   * y los marcos de puerta solo cuentan si el guion habla de ellos: casi siempre se tocan para andar.
   */
  furnitureReaction(index: number, using?: string): 'new' | 'seen' | undefined {
    const f = this.world.map.furniture[index];
    if (!f.room || f.hidden) return undefined;
    const scene = this.sceneAt({ kind: 'furniture', index, using });
    if (!scene) return undefined;
    const { flat } = defOf(f, this.world.furnitureDefs);
    if (scene.trigger.on === 'usar' && !scene.trigger.with && (flat === 'suelo' || flat === 'dintel')) return undefined;
    return this.state.seen.includes(scene.id) ? 'seen' : 'new';
  }

  /** Tramos que se caminarían al tocar `target`. No cambia nada. */
  route(target: Target): Point[] {
    const reach = new Reach(this.world, this.state.pos);
    const { stands } = this;
    const it = target.kind === 'floor' ? undefined : this.subject(target, stands);
    const destination = target.kind === 'floor' ? reach.nearestTo(target) : it && stands.best(it, reach);
    if (!destination) return [];
    const path = reach.pathTo(destination);
    return path.length > 0 ? path : [{ ...this.state.pos }];
  }

  /** Procesa un toque. Devuelve el punto de destino. */
  tap(target: Target): Point {
    const path = this.route(target);
    if (path.length === 0) return this.state.pos;
    this.path = this.slides && this.skating ? bend(this.world, this.position, this.way, path) : path;
    this.goal = target;
    return path[path.length - 1];
  }

  /** Avanza el tiempo. `speed` va en píxeles del escenario por segundo. */
  update(seconds: number, speed: number): GameEvent[] {
    const events: GameEvent[] = [];
    this.checkRoom(events);
    let budget = seconds * speed;
    while (budget > 0 && this.path.length > 0) {
      const next = this.path[0];
      const dx = next.x - this.position.x;
      const dy = next.y - this.position.y;
      const gap = Math.hypot(dx, dy);
      if (gap > 1) this.state.facing = facingFor(dx, dy);
      if (gap > 0) this.way = { x: dx / gap, y: dy / gap };
      const slice = Math.min(budget, SLICE);
      const pace = this.pace(slice);
      const step = Math.min(gap, slice * pace);
      budget -= step / pace;
      if (step < gap) {
        this.position.x += (dx / gap) * step;
        this.position.y += (dy / gap) * step;
      } else {
        this.position.x = next.x;
        this.position.y = next.y;
        this.path.shift();
        if (this.path.length === 0) this.glide.stop();
      }
      // El redondeo podría caer dentro de un mueble; en ese caso vale el punto anterior.
      const rounded = { x: Math.round(this.position.x), y: Math.round(this.position.y) };
      if (this.world.isFree(rounded)) this.state.pos = rounded;
      this.checkRoom(events);
      if (this.path.length === 0) {
        events.push({ type: 'arrived' });
        this.act(events);
      }
    }
    this.checkCollections(events);
    if (this.patience.wait(seconds, this.state)) events.push({ type: 'stuck' });
    if (events.length) this.settle(events);
    return events;
  }

  /** Veces la velocidad de andar a la que se va ahora. */
  private pace(px: number): number {
    const onIce = groundAt(this.world, this.position) === 'hielo';
    let left = 0;
    let from = this.position;
    for (const to of this.path) {
      left += Math.hypot(to.x - from.x, to.y - from.y);
      from = to;
    }
    const pace = this.glide.advance(px, onIce, left);
    if (this.slides) return pace;
    this.glide.ratio = 1;
    return 1;
  }

  /** Se ha avisado de que puede pedir ayuda, y sigue igual. */
  get stuck(): boolean {
    return this.patience.stuck;
  }

  /** Lo que sale solo por llamar, si hay algo. */
  sceneOnCall(): Scene | undefined {
    return this.story.find({ on: 'llamar', id: this.companion }, this.context);
  }

  /**
   * Pide ayuda a quien acompaña, esté donde esté: responde lo mismo que en persona. Si hay una escena de
   * llamada, va delante; si es de las que se repiten, sustituye a la respuesta.
   */
  call(): GameEvent[] {
    const events: GameEvent[] = [];
    const id = this.companion;
    this.patience.reset();
    const opening = this.sceneOnCall();
    this.play(opening, events);
    if (!opening?.repeat) {
      this.state.talks[id] = (this.state.talks[id] ?? 0) + 1;
      this.play(this.sceneAt({ kind: 'character', id }), events);
    }
    this.settle(events);
    return events;
  }

  /** Dónde señalar el camino: la siguiente puerta hacia el sitio del que se ha dado una pista clara. */
  get beacon(): Point | undefined {
    const place = placeToShow(this.sceneAt({ kind: 'character', id: this.companion }), this.state);
    if (!place || place === this.world.roomAt(this.state.pos)?.id) return undefined;
    const [kind, a, b, c, d] = this.world.map.rooms.find((r) => r.id === place)!.shapes[0];
    const path = this.route({ kind: 'floor', ...(kind === 'rect' ? { x: a + c / 2, y: b + d / 2 } : { x: a, y: b }) });
    return firstDoor(this.state.pos, path, this.world.map.furniture, this.world.furnitureDefs);
  }

  private get companion(): string {
    return this.game.companionOf(this.state.hero);
  }

  private get stands(): Stands {
    return new Stands(this.world, this.game.sizeOf);
  }

  /** Aquello a lo que hay que acercarse, si sigue ahí. */
  private subject(target: Exclude<Target, { kind: 'floor' }>, stands: Stands): Subject | undefined {
    if (target.kind === 'furniture') {
      const f = this.world.map.furniture[target.index];
      return f.hidden ? undefined : stands.furniture(f);
    }
    const thing = (target.kind === 'character' ? this.world.characters : this.itemsInWorld).find((p) => p.id === target.id);
    return thing && (target.kind === 'character' ? stands.person(thing) : stands.item(thing));
  }

  /** La escena que saldría ahora al llegar junto a `target`. */
  sceneAt(target: Target): Scene | undefined {
    if (target.kind === 'floor') return undefined;
    const { using } = target;
    if (target.kind === 'furniture') {
      const { type, room } = this.world.map.furniture[target.index];
      const place = { ...(room && { room }) };
      return this.story.find(using ? { on: 'usar', id: using, with: type, ...place } : { on: 'tocar', id: type, ...place }, this.context);
    }
    const { id } = target;
    if (using) return this.story.find({ on: 'usar', id: using, with: id }, this.context);
    return this.story.find({ on: target.kind === 'item' ? 'coger' : 'hablar', id }, this.context);
  }

  /** La que saldría ahora al entrar en una estancia. */
  sceneOnEntering(room: string): Scene | undefined {
    return this.story.find({ on: 'entrar', id: room }, this.context);
  }

  private act(events: GameEvent[]): void {
    let goal = this.goal;
    this.goal = null;
    if (!goal || goal.kind === 'floor') return;
    const { stands } = this;
    const it = this.subject(goal, stands);
    if (!it) return;
    this.state.facing = stands.facing(it, this.state.pos);
    if (goal.using && !this.state.inventory.includes(goal.using)) goal = { ...goal, using: undefined };
    if (goal.using) events.push({ type: 'used', id: goal.using });
    else if (goal.kind === 'character') this.state.talks[goal.id] = (this.state.talks[goal.id] ?? 0) + 1;
    const played = this.play(this.sceneAt(goal), events, goal);
    // Si el guion no dice otra cosa, tocar un objeto es cogerlo.
    if (!played && goal.kind === 'item' && !goal.using) events.push(...EFFECTS.dar.run(this.state, goal.id));
    this.checkFinished(events);
  }

  private get context(): ConditionContext {
    return this.game.contextFor(this.state);
  }

  /** Pone el escenario al día con lo que acaba de pasar. */
  private settle(events: GameEvent[]): void {
    const world = this.game.worldFor(this.state);
    if (world === this.world) return;
    this.world = world;
    events.push({ type: 'changed' });
    const path: Point[] = [];
    // Alguien o algo se ha puesto donde estaba el protagonista: se aparta.
    const spot = world.isFree(this.state.pos) ? undefined : world.freeNear(this.state.pos);
    if (spot) {
      this.state.pos = spot;
      path.push({ ...spot });
    }
    if (this.goal) path.push(...this.route(this.goal));
    this.path = path;
    if (path.length === 0) {
      this.goal = null;
      this.glide.stop();
    }
  }

  /** Pone en marcha una escena, si la hay. */
  private play(scene: Scene | undefined, events: GameEvent[], target?: Target): boolean {
    if (!scene) return false;
    const changes = this.story.run(scene, this.context);
    const lines = nextLines(scene, this.state).map((line): SpokenLine => {
      const look = this.world.characters.find((c) => c.id === line.who)?.look;
      return look ? { ...line, look } : line;
    });
    if (lines.length > 0) events.push({ type: 'scene', lines, ...(target?.kind === 'character' && { id: target.id }), ...(target?.kind === 'furniture' && { furniture: target.index }) });
    events.push(...changes);
    this.checkFinished(events);
    return true;
  }

  private checkRoom(events: GameEvent[]): void {
    const room = this.world.roomAt(this.state.pos)?.id;
    if (!room || room === this.room) return;
    this.room = room;
    const first = !this.state.visitedRooms.includes(room);
    if (first) this.state.visitedRooms.push(room);
    events.push({ type: 'room', id: room, first });
    this.play(this.sceneOnEntering(room), events);
    this.checkFinished(events);
  }

  /** Al coger algo de una colección, sale la escena de los que se llevan, si la hay. */
  private checkCollections(events: GameEvent[]): void {
    const gained = events.flatMap((e) => (e.type === 'gained' ? [e.id] : []));
    for (const { id, items } of this.game.content.collections) {
      const fresh = items.filter((i) => gained.includes(i)).length;
      const have = items.filter((i) => this.state.inventory.includes(i)).length;
      for (let count = have - fresh + 1; count <= have; count++) this.play(this.story.find({ on: 'reunir', id, count }, this.context), events);
    }
  }

  private checkFinished(events: GameEvent[]): void {
    if (this.state.finished || !this.story.isOver(this.context)) return;
    this.state.finished = true;
    events.push({ type: 'finished' });
  }
}
