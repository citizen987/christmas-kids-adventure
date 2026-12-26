/** Lo que cambia en el escenario según lo que ha pasado en la partida: `estados` en `data/`. */
import { holds, type ConditionContext } from '../story/conditions.ts';
import type { FurnitureDef, FurniturePlacement, Point, Thing } from '../types.ts';

/** Posición del estado que toca, o -1 si está como al principio. */
export const stateOf = (thing: Thing, context: ConditionContext): number =>
  thing.states?.findIndex((s) => holds(s.when, context)) ?? -1;

/** `thing` tal como queda en ese estado. Darle un lugar a algo escondido lo hace aparecer. */
export function settle<T extends Thing>(thing: T, index: number): T {
  const state = thing.states?.[index];
  if (!state) return thing;
  const { x = thing.x, y = thing.y, look = thing.look, facing = thing.facing, roams = thing.roams, touched = thing.touched } = state;
  return { ...thing, x, y, look, facing, roams, touched, hidden: state.hidden ?? (state.x === undefined && thing.hidden) };
}

/** Lo que mide un mueble: lo que mida aquello con lo que se dibuja. */
export const defOf = (f: FurniturePlacement, defs: Record<string, FurnitureDef>): FurnitureDef => defs[f.look ?? f.type];

/** ¿Se queda siempre en su sitio? Entonces su sombra, y él mismo si es plano, van pintados en el fondo. */
export const isFixed = (f: FurniturePlacement, defs: Record<string, FurnitureDef>): boolean =>
  !f.hidden && !f.states?.some((s) => s.hidden || s.x !== undefined || (s.look && (defs[f.type].flat || defs[s.look].flat)));

/** Altura por la que se ordena un mueble al dibujarlo: lo de más abajo tapa a lo de más arriba. */
export const furnitureDepth = (f: FurniturePlacement, defs: Record<string, FurnitureDef>): number => f.y - defOf(f, defs).h / 2;

/** Los muebles sobre los que está un objeto. */
export const supportsOf = ({ x, y }: Point, furniture: FurniturePlacement[], defs: Record<string, FurnitureDef>): FurniturePlacement[] =>
  furniture.filter((f) => {
    const { flat, w, h } = defOf(f, defs);
    return !flat && !f.hidden && Math.abs(x - f.x) <= w / 2 && y <= f.y && y >= f.y - h;
  });

/** La de un objeto es su base, como todo. Solo si está encima de un mueble se adelanta lo justo para verse sobre él. */
export function itemDepth(p: Point, furniture: FurniturePlacement[], defs: Record<string, FurnitureDef>): number {
  return Math.max(p.y, ...supportsOf(p, furniture, defs).map((f) => furnitureDepth(f, defs) + 0.5));
}
