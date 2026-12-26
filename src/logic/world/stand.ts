/**
 * Dónde se pone el protagonista para hablar con alguien, coger algo o mirar un mueble. La regla es que quien juega
 * lo vea todo: a los dos, enteros, y mejor de lado o por delante. Por detrás, solo si no hay otro sitio.
 */
import type { Facing, FurniturePlacement, Placement, Point } from '../types.ts';
import type { Size } from '../view/camera.ts';
import { facingFor } from './facing.ts';
import type { Reach } from './pathfinding.ts';
import { defOf, furnitureDepth, itemDepth, supportsOf } from './things.ts';
import type { World } from './world.ts';

/** Lo que mide un dibujo, por su nombre en el atlas: `mueble/sofa`. */
export type SizeOf = (drawing: string) => Size | undefined;

/** Algo a lo que acercarse. */
export interface Subject {
  /** Lo que ocupa en el suelo: centro de la base, y lo que se extiende a los lados y hacia atrás. */
  x: number; y: number; w: number; h: number;
  /** Dónde está de verdad, si va encima de un mueble: `x` es entonces el centro del mueble. */
  at: number;
  /** Lo que se ve. */
  box: Box;
  depth: number;
  /** Colgado de la pared: se mira desde abajo y nunca se llega a tocar. */
  hung?: boolean;
  /** Solo vale justo desde delante. */
  frontal?: boolean;
  /** Solo vale desde esta estancia. */
  room?: string;
  /** Lo que hay que separarse de su centro. */
  elbow: number;
  /** Es alguien, con este nombre. */
  who?: string;
}
interface Box { x: number; y: number; w: number; h: number }

/** Lo que se ve de una persona, más o menos. */
const PERSON = { w: 18, h: 44 };
const ITEM = 16;
/** Lo que ocupa una persona en el suelo. */
const FEET = { w: 14, h: 8 };
/** Hueco que hay detrás de un marco de puerta: ahí el dintel tapa. */
const DOORWAY = { half: 22, deep: 46 };

/** Separación de los sitios que se prueban, y lo lejos que se busca: primero cerca y, si no hay nada, más allá. */
const STEP = 3;
const REACHES = [30, 52, 80];
/** Más cerca que esto, dos personas se pisan, o se pisa el objeto que se iba a coger. */
const ELBOW = { person: 17, item: 12 };
/** Con alguien así de cerca, parece que se está con él y no con lo que se mira. */
const NEAR = 24;
/** Para saber si a un lado de algo hay sitio: lo que se separa de él, y lo que se mete hacia atrás. */
const BESIDE = { out: 7, back: 6 };

/** Cuánto pesa cada cosa, en píxeles que se andarían de más con tal de evitarla. */
const COST = {
  /** Por píxel de separación, y por píxel de camino. */
  gap: 1.6, walk: 0.12,
  /** Por píxel de lado hasta un objeto que está encima de un mueble. */
  along: 1.2,
  /** Estar por detrás, y por píxel más atrás que su mitad. */
  behind: 26, back: 0.8,
  /** Tener más cerca a otra persona: parecería que se habla con ella. Con las cosas importa menos. */
  crowd: 130, near: 12,
  /** Con alguien, por píxel que falta para quedar a su altura, o justo delante o detrás si a los lados no se cabe. */
  skew: 6,
  /** Cruzar al otro lado, si ya se estaba a uno en la misma estancia. */
  cross: 30,
  /** Estar delante y no a un lado: solo se le ve la espalda. */
  front: 5,
  /** Todo el protagonista tapado, y todo lo que mira tapado por él. */
  hidden: 90, hiding: 45,
  /** Lo mismo para lo que se mira justo de frente: mejor un paso atrás. */
  hidingFrontal: 110,
  doorway: 120,
};

export class Stands {
  constructor(private readonly world: World, private readonly sizeOf: SizeOf) {}

  person(p: Placement): Subject {
    return { x: p.x, at: p.x, y: p.y + FEET.h / 2, ...FEET, box: around(p, PERSON), depth: p.y, elbow: ELBOW.person, who: p.id };
  }

  /** Un objeto por coger. Si está encima de un mueble, uno se arrima al mueble. */
  item(p: Placement): Subject {
    const { map: { furniture }, furnitureDefs } = this.world;
    const [support] = supportsOf(p, furniture, furnitureDefs);
    const seen = { at: p.x, box: around(p, { w: ITEM, h: ITEM }), depth: itemDepth(p, furniture, furnitureDefs) };
    if (!support) return { x: p.x, y: p.y, w: 0, h: 0, ...seen, elbow: ELBOW.item };
    const { w, h } = defOf(support, furnitureDefs);
    return { x: support.x, y: support.y, w, h, ...seen, elbow: 0 };
  }

  /** Un mueble, siempre desde su misma estancia. */
  furniture(f: FurniturePlacement): Subject {
    const def = defOf(f, this.world.furnitureDefs);
    const hung = def.flat === 'pared';
    const box = this.boxOf(f);
    // Lo pintado en el suelo no estorba, pero no hay que pisarlo.
    const { w, h } = def.flat ? { w: box.w, h: hung ? 0 : box.h } : def;
    return { x: f.x, at: f.x, y: f.y, w, h, box, depth: def.flat ? -1 : furnitureDepth(f, this.world.furnitureDefs), hung, frontal: def.frontal, room: f.room, elbow: 0 };
  }

  private boxOf(f: FurniturePlacement): Box {
    return around(f, this.sizeOf(`mueble/${f.look ?? f.type}`) ?? defOf(f, this.world.furnitureDefs));
  }

  /** El mejor sitio de los que se alcanzan. */
  best(it: Subject, reach: Reach): Point | undefined {
    // Lo que puede tapar al protagonista por aquí cerca.
    const covers = this.world.map.furniture
      .filter((f) => !f.hidden && !defOf(f, this.world.furnitureDefs).flat)
      .map((f) => ({ box: this.boxOf(f), depth: furnitureDepth(f, this.world.furnitureDefs) }))
      .concat(this.world.characters.map((c) => ({ box: around(c, PERSON), depth: c.y })));
    // De qué lado se viene, si ya se estaba en su estancia.
    const { start } = reach;
    const came = this.world.roomAt(start)?.id === (it.room ?? this.world.roomAt({ x: it.x, y: it.y })?.id) && Math.abs(start.x - it.x) > it.w / 2 ? start.x - it.x : 0;
    const others = this.world.characters.filter((c) => c.id !== it.who);
    // De frente hay que poder apartarse lo bastante para no taparlo.
    for (const far of it.frontal ? REACHES.slice(1) : REACHES) {
      let best: Point | undefined;
      let least = Infinity;
      // Se cuenta desde su centro, para que entren los sitios justo a su altura y justo delante.
      const [cx, cy] = [Math.round(it.x), Math.round(it.y - it.h / 2)];
      const across = it.frontal ? 0 : Math.floor((it.w / 2 + far) / STEP) * STEP;
      const along = Math.floor((it.h / 2 + far) / STEP) * STEP;
      for (let y = cy - along; y <= cy + along; y += STEP) {
        for (let x = cx - across; x <= cx + across; x += STEP) {
          const p = { x, y };
          const apart = gapTo(it, p);
          if (apart > far || Math.hypot(x - it.x, y - it.y + it.h / 2) < it.elbow || !this.valid(it, p)) continue;
          const closest = it.who ? Math.hypot(it.x - x, it.y - y) : NEAR;
          const crowded = others.some((c) => Math.hypot(c.x - x, c.y - y) < closest);
          const looks = this.looks(it, p, covers) + apart * COST.gap + (crowded ? COST[it.who ? 'crowd' : 'near'] : 0)
            + (it.who ? Math.min(Math.abs(x - it.x), Math.abs(y - cy)) * COST.skew : 0) + (came * (x - it.x) < 0 ? COST.cross : 0);
          if (looks >= least) continue;
          // Lo más lento, al final: solo de los que aún pueden ganar.
          const cost = looks + reach.distanceTo(p) * COST.walk;
          if (cost < least) { best = p; least = cost; }
        }
      }
      if (best) return best;
    }
    return undefined;
  }

  /**
   * Hacia dónde mirarlo desde `p`. A su lado, de perfil; delante, de espaldas a quien juega, también si está en la
   * pared o en una fila de muebles y uno se ha puesto un poco a un lado para no taparlo.
   */
  facing(it: Subject, p: Point): Facing {
    if (it.who) return facingFor(it.x - p.x, it.y - FEET.h / 2 - p.y);
    const side = Math.abs(p.x - it.x) - it.w / 2;
    const profile = p.x < it.x ? 'right' : 'left';
    const room = { x: it.x + Math.sign(p.x - it.x) * (it.w / 2 + BESIDE.out), y: it.y - Math.min(it.h / 2, BESIDE.back) };
    if (side >= 0 && p.y >= it.y - it.h && this.world.isFree(room)) return profile;
    if (p.y > it.y - it.h / 2) return 'up';
    return side > it.y - it.h - p.y ? profile : 'down';
  }

  /** ¿Se puede estar ahí, en el mismo cuarto y sin muro en medio? */
  private valid(it: Subject, p: Point): boolean {
    const { world } = this;
    if (!world.isFree(p) || (it.room && world.roomAt(p)?.id !== it.room)) return false;
    if (it.frontal && p.y <= it.y) return false;
    return it.hung ? p.y > it.y : world.clearLine(p, { x: clamp(p.x, it.x - it.w / 2, it.x + it.w / 2), y: clamp(p.y, it.y - it.h, it.y) }, true);
  }

  /** Lo mal que se vería desde ahí. */
  private looks(it: Subject, p: Point, covers: { box: Box; depth: number }[]): number {
    const hero = around(p, PERSON);
    const hidden = Math.max(0, ...covers.map(({ box, depth }) => (depth > p.y ? shared(hero, box) : 0)));
    const hiding = it.depth <= p.y ? shared(it.box, hero) : 0;
    const aside = Math.abs(p.x - it.x) > it.w / 2;
    const inDoorway = this.world.map.furniture.some((d) => defOf(d, this.world.furnitureDefs).flat === 'dintel'
      && Math.abs(p.x - d.x) < DOORWAY.half && p.y < d.y && p.y > d.y - DOORWAY.deep);
    return hidden * COST.hidden + hiding * (it.frontal ? COST.hidingFrontal : COST.hiding) + (inDoorway ? COST.doorway : 0)
      + Math.max(0, Math.abs(p.x - it.at) - ELBOW.person) * (it.at === it.x ? 0 : COST.along)
      + Math.max(0, it.y - it.h / 2 - p.y) * COST.back + (p.y < it.y - it.h ? COST.behind : aside ? 0 : COST.front);
  }
}

/** Un dibujo apoyado en el centro de su base. */
const around = ({ x, y }: Point, { w, h }: Size): Box => ({ x: x - w / 2, y: y - h, w, h });
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** Qué parte de `a` queda bajo `b`. */
function shared(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? (w * h) / (a.w * a.h) : 0;
}

/** Lo que hay entre `p` y el hueco de algo en el suelo. */
function gapTo({ x, y, w, h }: Subject, p: Point): number {
  return Math.hypot(Math.max(Math.abs(p.x - x) - w / 2, 0), Math.max(p.y - y, y - h - p.y, 0));
}
