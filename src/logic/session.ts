import type { Game } from './game.ts';
import type { GameState } from './save/state.ts';
import type { ConditionContext } from './story/conditions.ts';
import { EFFECTS, type StoryEvent } from './story/effects.ts';
import type { Story } from './story/story.ts';
import type { Line, Scene } from './story/types.ts';
import type { Facing, FurniturePlacement, Placement, Point } from './types.ts';
import { Reach } from './world/pathfinding.ts';
import type { World } from './world/world.ts';

/** `using`: objeto del inventario que se quiere usar sobre eso. `index`: posición del mueble en el mapa. */
export type Target =
  | { kind: 'floor'; x: number; y: number }
  | { kind: 'character'; id: string; using?: string }
  | { kind: 'item'; id: string; using?: string }
  | { kind: 'furniture'; index: number; using?: string };

export type GameEvent =
  | { type: 'room'; id: string; first: boolean }
  | { type: 'arrived' }
  /** Una escena del guion. `id` es el personaje al que se ha tocado, si lo hay. */
  | { type: 'scene'; id?: string; lines: Line[] }
  | StoryEvent
  /** Se ha probado a usar un objeto, haya servido o no. */
  | { type: 'used'; id: string }
  | { type: 'finished' };

/**
 * Una partida en marcha. No sabe nada de gráficos: recibe toques y tiempo,
 * y devuelve lo que ha pasado.
 */
export class Session {
  /** Posición exacta; `state.pos` es la misma, redondeada, y es la que se guarda. */
  readonly position: Point;
  readonly world: World;
  private readonly story: Story;
  private path: Point[] = [];
  private goal: Target | null = null;
  private room: string | undefined;

  constructor(
    readonly game: Game,
    readonly state: GameState,
  ) {
    this.world = game.worldFor(state.hero);
    this.story = game.storyFor(state.hero);
    this.position = { ...state.pos };
  }

  get moving(): boolean {
    return this.path.length > 0;
  }

  get itemsInWorld(): Placement[] {
    return this.world.map.items.filter((i) => !this.state.taken.includes(i.id));
  }

  /**
   * ¿Responde un mueble al tocarlo? `new` si tiene algo que aún no se ha visto. Las alfombras
   * y los marcos de puerta solo cuentan si el guion habla de ellos: casi siempre se tocan para andar.
   */
  furnitureReaction(index: number, using?: string): 'new' | 'seen' | undefined {
    const f = this.world.map.furniture[index];
    if (!f.room) return undefined;
    const scene = this.sceneFor(f, using);
    if (!scene) return undefined;
    const { flat } = this.world.furnitureDefs[f.type];
    if (scene.trigger.on === 'usar' && !scene.trigger.with && (flat === 'suelo' || flat === 'dintel')) return undefined;
    return this.state.seen.includes(scene.id) ? 'seen' : 'new';
  }

  private sceneFor({ type, room }: FurniturePlacement, using?: string): Scene | undefined {
    const place = { ...(room && { room }) };
    return this.story.find(using ? { on: 'usar', id: using, with: type, ...place } : { on: 'tocar', id: type, ...place }, this.context);
  }

  /** Tramos que se caminarían al tocar `target`. No cambia nada. */
  route(target: Target): Point[] {
    const reach = new Reach(this.world, this.state.pos);
    const thing = this.locate(target);
    const destination = target.kind === 'furniture' ? reach.nextTo(this.world.map.furniture[target.index])
      : thing ? reach.besides(thing) : reach.nearestTo(target as Point);
    if (!destination) return [];
    const path = reach.pathTo(destination);
    return path.length > 0 ? path : [{ ...this.state.pos }];
  }

  /** Procesa un toque. Devuelve el punto de destino. */
  tap(target: Target): Point {
    const path = this.route(target);
    if (path.length === 0) return this.state.pos;
    this.path = path;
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
      const step = Math.min(gap, budget);
      budget -= step;
      if (step < gap) {
        this.position.x += (dx / gap) * step;
        this.position.y += (dy / gap) * step;
      } else {
        this.position.x = next.x;
        this.position.y = next.y;
        this.path.shift();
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
    return events;
  }

  private locate(target: Target): Point | undefined {
    if (target.kind === 'floor') return undefined;
    if (target.kind === 'furniture') {
      const f = this.world.map.furniture[target.index];
      return { x: f.x, y: f.y - this.world.furnitureDefs[f.type].h / 2 };
    }
    const list = target.kind === 'character' ? this.world.characters : this.itemsInWorld;
    return list.find((p) => p.id === target.id);
  }

  private act(events: GameEvent[]): void {
    const goal = this.goal;
    this.goal = null;
    if (!goal || goal.kind === 'floor') return;
    const thing = this.locate(goal);
    if (!thing) return;
    this.state.facing = facingFor(thing.x - this.state.pos.x, thing.y - this.state.pos.y);
    const using = goal.using && this.state.inventory.includes(goal.using) ? goal.using : undefined;
    if (using) events.push({ type: 'used', id: using });
    if (goal.kind === 'furniture') {
      this.play(this.sceneFor(this.world.map.furniture[goal.index], using), events);
      return;
    }
    if (using) {
      this.play(this.story.find({ on: 'usar', id: using, with: goal.id }, this.context), events, goal);
      return;
    }
    if (goal.kind === 'item') {
      // Si el guion no dice otra cosa, tocar un objeto es cogerlo.
      if (!this.play(this.story.find({ on: 'coger', id: goal.id }, this.context), events)) events.push(...EFFECTS.dar.run(this.state, goal.id));
      return;
    }
    this.state.talks[goal.id] = (this.state.talks[goal.id] ?? 0) + 1;
    this.play(this.story.find({ on: 'hablar', id: goal.id }, this.context), events, goal);
    this.checkFinished(events);
  }

  private get context(): ConditionContext {
    const { rooms } = this.world.map;
    return { state: this.state, rooms: rooms.map((r) => r.id), people: this.world.characters.map((c) => c.id) };
  }

  /** Pone en marcha una escena, si la hay. */
  private play(scene: Scene | undefined, events: GameEvent[], target?: Target): boolean {
    if (!scene) return false;
    const changes = this.story.run(scene, this.context);
    if (scene.lines.length > 0) events.push({ type: 'scene', lines: scene.lines, ...(target?.kind === 'character' && { id: target.id }) });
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
    this.play(this.story.find({ on: 'entrar', id: room }, this.context), events);
    this.checkFinished(events);
  }

  private checkFinished(events: GameEvent[]): void {
    if (this.state.finished || !this.story.isOver(this.context)) return;
    this.state.finished = true;
    events.push({ type: 'finished' });
  }
}

export function facingFor(dx: number, dy: number): Facing {
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy < 0 ? 'up' : 'down';
}
