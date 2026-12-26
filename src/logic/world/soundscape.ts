/** Qué se oye y qué se pisa en cada punto del escenario. Hacerlo sonar es cosa del motor. */
import type { Point } from '../types.ts';
import { defOf } from './things.ts';
import type { World } from './world.ts';

/** Hasta aquí se oye entero; a partir de la segunda distancia, nada. */
const NEAR = 30;
const FAR = 140;
/** Lo que llega de otra zona, a través de la pared. */
const MUFFLED = 0.3;
/** Dónde está el umbral de una puerta, por encima de la base de su marco. */
const THRESHOLD = 20;
const DOORWAY = 26;

/** Lo que ocupan en la piscina el bordillo y, arriba, la pared de azulejos que baja hasta el hielo. */
const RIM = 10;
const WALL = 24;

/** Suelos al aire libre, que no se declaran como los de casa. */
export const OUTDOOR = ['hielo', 'losas', 'camino', 'nieve'] as const;

/** Tipo de suelo bajo un punto. Las alfombras aparte: su tamaño lo sabe el dibujo. */
export function groundAt({ map }: World, { x, y }: Point): string {
  const inside = ([a, b, w, h]: number[]) => x >= a && y >= b && x < a + w && y < b + h;
  const floor = map.floors.filter((f) => f.rects.some(inside)).at(-1);
  if (floor) return floor.type;
  if (inside(map.pool)) {
    const [left, top, w, h] = map.pool;
    return inside([left + RIM, top + WALL, w - RIM * 2, h - WALL - RIM]) ? 'hielo' : 'losas';
  }
  if (map.decks.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1)) return 'losas';
  const onPath = map.path.lines.some((line) => line.slice(1).some((to, i) => distance({ x, y }, line[i], to) <= map.path.width / 2));
  return onPath ? 'camino' : 'nieve';
}

function distance(p: Point, [ax, ay]: [number, number], [bx, by]: [number, number]): number {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - ax - t * dx, p.y - ay - t * dy);
}

/** Ambientes que se oyen desde un punto y con qué fuerza, de 0 a 1. */
export function ambienceAt(world: World, p: Point, zone = world.zoneAt(p)): Record<string, number> {
  const mix: Record<string, number> = {};
  const hear = (id: string, gain: number) => { if (gain > 0) mix[id] = Math.max(mix[id] ?? 0, gain); };
  for (const f of world.map.furniture) {
    const { ambience } = defOf(f, world.furnitureDefs);
    if (!ambience || f.hidden) continue;
    const near = Math.min(1, (FAR - Math.hypot(f.x - p.x, f.y - p.y)) / (FAR - NEAR));
    if (near > 0) hear(ambience, near ** 2 * (world.zoneAt({ x: f.x, y: f.y - 1 }) === zone ? 1 : MUFFLED));
  }
  const around = world.map.zones.find((z) => z.id === zone)?.ambience;
  if (around) hear(around, 1);
  return mix;
}

/** Lo que suena al cruzar una puerta entre dos puntos. */
export function doorBetween(world: World, from: Point, to: Point): string | undefined {
  for (const f of world.map.furniture) {
    const { passing } = defOf(f, world.furnitureDefs);
    const line = f.y - THRESHOLD;
    if (passing && !f.hidden && Math.abs(to.x - f.x) < DOORWAY && from.y < line !== to.y < line) return passing;
  }
  return undefined;
}
