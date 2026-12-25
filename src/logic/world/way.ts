/** Qué señalar para que alguien llegue a una estancia. */
import type { FurnitureDef, FurniturePlacement, Point } from '../types.ts';
import { defOf } from './things.ts';

/** Medio hueco de una puerta, con margen. */
const HALF = 20;
/** La línea que se cruza al pasar por ella, desde la base de su marco. */
const SILL = 8;

/** La primera puerta que atraviesa el camino. Sin puertas de por medio, el final del camino. */
export function firstDoor(start: Point, path: Point[], furniture: FurniturePlacement[], defs: Record<string, FurnitureDef>): Point {
  const doors = furniture.filter((f) => defOf(f, defs).flat === 'dintel');
  let from = start;
  for (const to of path) {
    const crossed = doors
      .map((door) => ({ door, part: (door.y - SILL - from.y) / (to.y - from.y) }))
      .filter(({ door, part }) => part >= 0 && part <= 1 && Math.abs(from.x + (to.x - from.x) * part - door.x) < HALF)
      .sort((a, b) => a.part - b.part)[0];
    if (crossed) return { x: crossed.door.x, y: crossed.door.y };
    from = to;
  }
  return from;
}
