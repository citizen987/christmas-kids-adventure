import { defOf } from './things.ts';
import type { FurnitureDef, MapData, Placement, Point, RoomDef, Shape } from '../types.ts';

/** Medio cuerpo del protagonista: lo que se separa de muros y muebles. */
const BODY = { x: 5, y: 3 };
/** Hueco que ocupa un personaje en el suelo. */
const CHARACTER = { x: 7, y: 4 };

export function contains([kind, a, b, c, d]: Shape, p: Point): boolean {
  if (kind === 'rect') return p.x >= a && p.y >= b && p.x < a + c && p.y < b + d;
  return ((p.x - a) / c) ** 2 + ((p.y - b) / d) ** 2 <= 1;
}

/** Escenario completo: casa y jardín en un único espacio sin cuadrícula. */
export class World {
  readonly width: number;
  readonly height: number;
  /** Los que se ven ahora. */
  readonly characters: Placement[];
  /** Un valor por píxel. Los obstáculos ya incluyen el cuerpo del protagonista. */
  private readonly solid: Uint8Array;
  private readonly walls: Uint8Array;

  constructor(
    readonly map: MapData,
    readonly furnitureDefs: Record<string, FurnitureDef>,
  ) {
    this.width = map.size.w;
    this.height = map.size.h;
    this.characters = map.characters.filter((c) => !c.hidden);
    this.walls = new Uint8Array(this.width * this.height);
    for (const { rect: [x, y, w, h] } of map.walls) this.fill(this.walls, ['rect', x, y, w, h + map.wallFace]);
    for (const [x, y, w, h] of map.fences) this.fill(this.walls, ['rect', x, y, w, h]);
    this.solid = this.walls.slice();
    for (const f of map.furniture) {
      const { shape, w, h, flat } = defOf(f, furnitureDefs);
      if (flat || f.hidden) continue;
      this.fill(this.solid, shape === 'rect' ? ['rect', f.x - w / 2, f.y - h, w, h] : ['ellipse', f.x, f.y - h / 2, w / 2, h / 2]);
    }
    for (const c of this.characters) this.fill(this.solid, ['ellipse', c.x, c.y, CHARACTER.x, CHARACTER.y]);
  }

  private fill(mask: Uint8Array, [kind, a, b, c, d]: Shape): void {
    const grown: Shape = kind === 'rect'
      ? ['rect', a - BODY.x, b - BODY.y, c + BODY.x * 2, d + BODY.y * 2]
      : ['ellipse', a, b, c + BODY.x, d + BODY.y];
    const [, ga, gb, gc, gd] = grown;
    const [left, top, right, bottom] = kind === 'rect' ? [ga, gb, ga + gc, gb + gd] : [ga - gc, gb - gd, ga + gc, gb + gd];
    for (let y = Math.max(0, Math.floor(top)); y <= Math.min(this.height - 1, Math.ceil(bottom)); y++) {
      for (let x = Math.max(0, Math.floor(left)); x <= Math.min(this.width - 1, Math.ceil(right)); x++) {
        if (contains(grown, { x, y })) mask[y * this.width + x] = 1;
      }
    }
  }

  private open(mask: Uint8Array, x: number, y: number): boolean {
    const px = Math.round(x);
    const py = Math.round(y);
    return px >= 0 && py >= 0 && px < this.width && py < this.height && mask[py * this.width + px] === 0;
  }

  isFree(p: Point): boolean {
    return this.open(this.solid, p.x, p.y);
  }

  /** El sitio libre más cercano, sin cruzar muros. */
  freeNear(p: Point): Point | undefined {
    for (let r = 1; r < 60; r++) {
      for (let k = 0; k < 24; k++) {
        const angle = (k / 24) * Math.PI * 2;
        const q = { x: Math.round(p.x + Math.cos(angle) * r), y: Math.round(p.y + Math.sin(angle) * r) };
        if (this.isFree(q) && this.clearLine(p, q, true)) return q;
      }
    }
    return undefined;
  }

  /** ¿Se puede ir en línea recta? Con `wallsOnly`, los muebles y personajes no estorban. */
  clearLine(from: Point, to: Point, wallsOnly = false): boolean {
    const mask = wallsOnly ? this.walls : this.solid;
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y)));
    for (let i = 1; i <= steps; i++) {
      if (!this.open(mask, from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps)) return false;
    }
    return true;
  }

  /** Zona de luz de un punto. Los muros no pertenecen a ninguna. */
  zoneAt({ x, y }: Point): string | undefined {
    return this.map.zones.find((z) => z.rects.some(([a, b, w, h]) => contains(['rect', a, b, w, h], { x, y })))?.id;
  }

  /** ¿Está al aire libre? */
  isOpen(p: Point): boolean {
    const id = this.zoneAt(p);
    return !!this.map.zones.find((z) => z.id === id)?.open;
  }

  roomAt(p: Point): RoomDef | undefined {
    return this.map.rooms.find((room) => room.shapes.some((s) => contains(s, p)));
  }
}
