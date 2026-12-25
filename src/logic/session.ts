import type { GameState } from './state';
import { progress } from './state';
import type { Facing, Placement, Point } from './types';
import { Reach } from './pathfinding';
import type { World } from './world';

export type Target =
  | { kind: 'floor'; x: number; y: number }
  | { kind: 'character'; id: string }
  | { kind: 'item'; id: string };

export type GameEvent =
  | { type: 'room'; id: string; first: boolean }
  | { type: 'arrived' }
  | { type: 'talk'; id: string; lines: string[] }
  | { type: 'picked'; id: string }
  | { type: 'finished' };

/**
 * Una partida en marcha. No sabe nada de gráficos: recibe toques y tiempo,
 * y devuelve lo que ha pasado.
 */
export class Session {
  /** Posición exacta; `state.pos` es la misma, redondeada, y es la que se guarda. */
  readonly position: Point;
  private path: Point[] = [];
  private goal: Target | null = null;
  private room: string | undefined;

  constructor(
    readonly world: World,
    readonly state: GameState,
    private readonly dialogues: Record<string, string[][]>,
  ) {
    this.position = { ...state.pos };
  }

  get moving(): boolean {
    return this.path.length > 0;
  }

  get itemsInWorld(): Placement[] {
    return this.world.map.items.filter((i) => !this.state.taken.includes(i.id));
  }

  /** Tramos que se caminarían al tocar `target`. No cambia nada. */
  route(target: Target): Point[] {
    const reach = new Reach(this.world, this.state.pos);
    const thing = this.locate(target);
    const destination = thing ? reach.besides(thing) : reach.nearestTo(target as Point);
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

  private locate(target: Target): Placement | undefined {
    if (target.kind === 'floor') return undefined;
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
    if (goal.kind === 'item') {
      this.state.taken.push(goal.id);
      this.state.inventory.push(goal.id);
      events.push({ type: 'picked', id: goal.id });
      return;
    }
    const talks = this.state.talks[goal.id] ?? 0;
    const conversations = this.dialogues[goal.id];
    this.state.talks[goal.id] = talks + 1;
    // Al agotar las conversaciones se repite la última.
    events.push({ type: 'talk', id: goal.id, lines: conversations[Math.min(talks, conversations.length - 1)] });
    this.checkFinished(events);
  }

  private checkRoom(events: GameEvent[]): void {
    const room = this.world.roomAt(this.state.pos)?.id;
    if (!room || room === this.room) return;
    this.room = room;
    const first = !this.state.visitedRooms.includes(room);
    if (first) this.state.visitedRooms.push(room);
    events.push({ type: 'room', id: room, first });
    this.checkFinished(events);
  }

  private checkFinished(events: GameEvent[]): void {
    if (this.state.finished || !progress(this.world, this.state).complete) return;
    this.state.finished = true;
    events.push({ type: 'finished' });
  }
}

export function facingFor(dx: number, dy: number): Facing {
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy < 0 ? 'up' : 'down';
}
