import type { Point } from './types';
import type { World } from './world';

/** Separación de los puntos que se exploran. El recorrido final no se ajusta a ellos. */
const GRID = 8;
const LINK = GRID * 1.8;
const AROUND = 16;

/** Cola de prioridad mínima. */
class Queue {
  private readonly heap: [number, number][] = [];
  get size(): number { return this.heap.length; }
  push(cost: number, id: number): void {
    const { heap } = this;
    let i = heap.push([cost, id]) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (heap[up][0] <= heap[i][0]) break;
      [heap[up], heap[i]] = [heap[i], heap[up]];
      i = up;
    }
  }
  pop(): [number, number] {
    const { heap } = this;
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) {
        let low = i;
        for (const k of [i * 2 + 1, i * 2 + 2]) if (k < heap.length && heap[k][0] < heap[low][0]) low = k;
        if (low === i) break;
        [heap[low], heap[i]] = [heap[i], heap[low]];
        i = low;
      }
    }
    return top;
  }
}

/**
 * Todo lo alcanzable desde un punto. Se explora una malla fina y luego el camino
 * se estira en líneas rectas, para que se camine en cualquier dirección.
 */
export class Reach {
  private readonly cols: number;
  private readonly rows: number;
  private readonly dist: Float64Array;
  private readonly parent: Int32Array;

  constructor(private readonly world: World, readonly start: Point) {
    this.cols = Math.floor(world.width / GRID);
    this.rows = Math.floor(world.height / GRID);
    this.dist = new Float64Array(this.cols * this.rows).fill(Infinity);
    this.parent = new Int32Array(this.dist.length).fill(-1);
    const queue = new Queue();
    for (const i of this.around(start)) {
      this.dist[i] = gap(start, this.node(i));
      queue.push(this.dist[i], i);
    }
    while (queue.size > 0) {
      const [cost, i] = queue.pop();
      if (cost > this.dist[i]) continue;
      const at = this.node(i);
      for (const next of this.around(at)) {
        const total = cost + gap(at, this.node(next));
        if (total >= this.dist[next]) continue;
        this.dist[next] = total;
        this.parent[next] = i;
        queue.push(total, next);
      }
    }
  }

  private node(i: number): Point {
    return { x: (i % this.cols) * GRID + GRID / 2, y: Math.floor(i / this.cols) * GRID + GRID / 2 };
  }

  /** Puntos de la malla a los que se llega en línea recta desde `p`. */
  private around(p: Point): number[] {
    const out: number[] = [];
    const cx = Math.floor(p.x / GRID);
    const cy = Math.floor(p.y / GRID);
    for (let y = Math.max(0, cy - 1); y <= Math.min(this.rows - 1, cy + 1); y++) {
      for (let x = Math.max(0, cx - 1); x <= Math.min(this.cols - 1, cx + 1); x++) {
        const i = y * this.cols + x;
        const q = this.node(i);
        if (gap(p, q) <= LINK && this.world.clearLine(p, q)) out.push(i);
      }
    }
    return out;
  }

  /** Último punto de la malla antes de `p`, por el camino más corto. */
  private last(p: Point): number {
    if (!this.world.isFree(p)) return -1;
    let best = -1;
    for (const i of this.around(p)) {
      if (Number.isFinite(this.dist[i]) && (best < 0 || this.dist[i] + gap(this.node(i), p) < this.dist[best] + gap(this.node(best), p))) best = i;
    }
    return best;
  }

  distanceTo(p: Point): number {
    const i = this.last(p);
    return i < 0 ? Infinity : this.dist[i] + gap(this.node(i), p);
  }

  /** Tramos rectos hasta `p`, sin incluir la salida. */
  pathTo(p: Point): Point[] {
    const points = [p];
    for (let i = this.last(p); i >= 0; i = this.parent[i]) points.unshift(this.node(i));
    if (points.length === 1) return [];
    const path: Point[] = [];
    let from = this.start;
    for (let k = 0; k < points.length;) {
      let far = k;
      for (let j = points.length - 1; j > k; j--) if (this.world.clearLine(from, points[j])) { far = j; break; }
      from = points[far];
      path.push(from);
      k = far + 1;
    }
    return path;
  }

  /** El propio `p` si se puede pisar; si no, el punto alcanzable más cercano. */
  nearestTo(p: Point): Point {
    const exact = { x: Math.round(p.x), y: Math.round(p.y) };
    if (Number.isFinite(this.distanceTo(exact))) return exact;
    let best = this.start;
    let bestGap = Infinity;
    for (let i = 0; i < this.dist.length; i++) {
      if (!Number.isFinite(this.dist[i])) continue;
      const g = gap(this.node(i), p);
      if (g < bestGap) { best = this.node(i); bestGap = g; }
    }
    return best;
  }

  /**
   * Mejor sitio desde el que tocar algo situado en `p`: cerca, sin muro en medio
   * y a ser posible de lado, para no taparlo.
   */
  besides(p: Point): Point | undefined {
    for (const radius of [17, 23, 30, 38]) {
      let best: Point | undefined;
      let bestCost = Infinity;
      for (let k = 0; k < AROUND; k++) {
        const angle = (k / AROUND) * Math.PI * 2;
        const q = { x: Math.round(p.x + Math.cos(angle) * radius), y: Math.round(p.y + Math.sin(angle) * radius * 0.75) };
        const cost = this.distanceTo(q) + Math.abs(Math.sin(angle)) * 30;
        if (cost < bestCost && this.world.clearLine(q, p, true)) { best = q; bestCost = cost; }
      }
      if (best) return best;
    }
    return undefined;
  }
}

function gap(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
