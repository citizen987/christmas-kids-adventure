/** Qué muebles tapan al protagonista tanto que hay que verlo a través de ellos. */
import type { FurnitureDef, FurniturePlacement, Point } from '../types.ts';
import { defOf, furnitureDepth } from './things.ts';

/** Un dibujo: lo que mide y dónde hay pintura, contando desde su esquina de arriba a la izquierda. */
export interface Art { w: number; h: number; painted: (x: number, y: number) => boolean }

/** Parte del cuerpo tapada a partir de la que se transparentan, y por debajo de la que dejan de hacerlo. La distancia entre las dos evita el parpadeo. */
const ENTER = 0.5;
const LEAVE = 0.3;
/** De los que tapan, los que apenas rozan se quedan como están. */
const SHARE = 0.15;
const TOUCH = 0.04;
/** Puntos del cuerpo que se miran: a los lados y de abajo arriba, desde los pies. */
const SIDES = [-8, -4, 0, 4, 8];
const RISE = 4;

export class Cover {
  /** Posición en la lista de muebles de los que ahora se transparentan. */
  through: ReadonlySet<number> = new Set();

  /** `tall`: lo que mide el protagonista. `artOf`: el dibujo con el que se ve un mueble. */
  update(hero: Point, tall: number, furniture: readonly FurniturePlacement[], defs: Record<string, FurnitureDef>, artOf: (f: FurniturePlacement) => Art): ReadonlySet<number> {
    const body: Point[] = [];
    for (let up = 2; up < tall; up += RISE) for (const side of SIDES) body.push({ x: hero.x + side, y: hero.y - up });
    const hidden = new Set<Point>();
    const shares = new Map<number, number>();
    furniture.forEach((f, index) => {
      // Los marcos de las puertas se ven siempre enteros: señalan las salidas.
      if (f.hidden || defOf(f, defs).flat || furnitureDepth(f, defs) <= hero.y) return;
      const art = artOf(f);
      const [left, top] = [f.x - art.w / 2, f.y - art.h];
      if (hero.x + SIDES.at(-1)! < left || hero.x + SIDES[0] > left + art.w || top > hero.y) return;
      const under = body.filter((p) => art.painted(Math.round(p.x - left), Math.round(p.y - top)));
      if (under.length) shares.set(index, under.length / body.length);
      for (const p of under) hidden.add(p);
    });
    const active = hidden.size / body.length >= (this.through.size ? LEAVE : ENTER);
    this.through = new Set(active ? [...shares].filter(([index, share]) => share >= (this.through.has(index) ? TOUCH : SHARE)).map(([index]) => index) : []);
    return this.through;
  }
}
