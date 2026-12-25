import type { Point } from './types';
import type { World } from './world';

const DIAGONAL = Math.SQRT2;
const STEPS: readonly [number, number, number][] = [
  [0, 1, 1], [0, -1, 1], [1, 0, 1], [-1, 0, 1],
  [1, 1, DIAGONAL], [1, -1, DIAGONAL], [-1, 1, DIAGONAL], [-1, -1, DIAGONAL],
];

/**
 * Distancias desde un punto a todo lo alcanzable (Dijkstra).
 * El mapa es pequeño, así que se explora entero en cada toque: con eso se sabe
 * a la vez qué es alcanzable, a qué distancia está y por dónde se llega.
 */
export class Reach {
  private readonly dist: Float64Array;
  private readonly parent: Int32Array;

  constructor(private readonly world: World, readonly start: Point) {
    const size = world.width * world.height;
    this.dist = new Float64Array(size).fill(Infinity);
    this.parent = new Int32Array(size).fill(-1);
    this.explore();
  }

  private explore(): void {
    const { world, dist, parent } = this;
    const done = new Uint8Array(dist.length);
    const first = this.start.y * world.width + this.start.x;
    dist[first] = 0;
    const open = new Set([first]);
    while (open.size > 0) {
      let current = -1;
      for (const i of open) if (current < 0 || dist[i] < dist[current]) current = i;
      open.delete(current);
      done[current] = 1;
      const cx = current % world.width;
      const cy = Math.floor(current / world.width);
      for (const [dx, dy, cost] of STEPS) {
        const x = cx + dx;
        const y = cy + dy;
        if (!world.isWalkable(x, y)) continue;
        // Sin atajos en diagonal por las esquinas de muros y muebles.
        if (dx && dy && !(world.isWalkable(cx + dx, cy) && world.isWalkable(cx, cy + dy))) continue;
        const next = y * world.width + x;
        const total = dist[current] + cost;
        if (done[next] || total >= dist[next]) continue;
        dist[next] = total;
        parent[next] = current;
        open.add(next);
      }
    }
  }

  distanceTo(p: Point): number {
    return this.world.inside(p.x, p.y) ? this.dist[p.y * this.world.width + p.x] : Infinity;
  }

  /** Casillas del recorrido, sin incluir la de salida. */
  pathTo(p: Point): Point[] {
    if (!Number.isFinite(this.distanceTo(p))) return [];
    const path: Point[] = [];
    let i = p.y * this.world.width + p.x;
    while (this.parent[i] >= 0) {
      path.unshift({ x: i % this.world.width, y: Math.floor(i / this.world.width) });
      i = this.parent[i];
    }
    return path;
  }

  /** Casilla alcanzable más cercana a `p`; a igualdad, la que menos obligue a caminar. */
  nearestTo(p: Point): Point {
    let best = this.start;
    let bestGap = Infinity;
    let bestWalk = Infinity;
    for (let y = 0; y < this.world.height; y++) {
      for (let x = 0; x < this.world.width; x++) {
        const walk = this.dist[y * this.world.width + x];
        if (!Number.isFinite(walk)) continue;
        const gap = (x - p.x) ** 2 + (y - p.y) ** 2;
        if (gap < bestGap || (gap === bestGap && walk < bestWalk)) {
          best = { x, y };
          bestGap = gap;
          bestWalk = walk;
        }
      }
    }
    return best;
  }

  /** Mejor casilla desde la que tocar algo situado en `p` (al lado, no en diagonal). */
  besides(p: Point): Point | undefined {
    const around = [
      { x: p.x, y: p.y + 1 }, { x: p.x - 1, y: p.y }, { x: p.x + 1, y: p.y }, { x: p.x, y: p.y - 1 },
    ].filter((q) => Number.isFinite(this.distanceTo(q)));
    around.sort((a, b) => this.distanceTo(a) - this.distanceTo(b));
    return around[0];
  }
}
