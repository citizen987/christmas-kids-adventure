/** Todo lo que contesta ahora al tocarlo, y a qué se refiere un dedo. */
import type { Session, Target } from './session.ts';
import type { FurniturePlacement, Placement, Point } from './types.ts';
import { gapTo, gapToDisc, pick, type Touchable } from './view/touch.ts';
import type { Art } from './world/cover.ts';
import { defOf } from './world/things.ts';

/** Bocadillo de un personaje: su centro, por encima de la cabeza, y su alto. */
export const BUBBLE = { above: 7, height: 16 };
/** Hasta dónde llega el brillo de un mueble. */
const SHINE = 7;

/** Una persona tal como se ve ahora. `y`, la de sus pies. */
export interface Person extends Point { id: string; art: Art; flip: boolean; tall: number; /** Adonde va a volver, si pasea. */ home?: Point }

/** Lo que se ve en pantalla. */
export interface Seen {
  people: readonly Person[];
  hero?: Person;
  furnitureArt: (f: FurniturePlacement) => Art;
  itemArt: (item: Placement) => Art;
  /** Dónde brilla un mueble, si brilla. */
  shineOf: (index: number) => Point | undefined;
}

export function targetAt(p: Point, zoom: number, session: Session, seen: Seen, using?: string): Target {
  const { map, furnitureDefs } = session.world;
  const here = session.world.roomAt(p);
  const reaches = (at: Point, room = session.world.roomAt(at)?.id) => session.discovered(at) && (!here || here.id === room);
  const things: Touchable<Target>[] = [];

  for (const { id, x, y, art, flip, tall, home } of seen.people) {
    const what: Target = { kind: 'character', id, using };
    // Quien pasea también vale donde estaba hace un momento, que es adonde va a volver.
    for (const at of home ? [{ x, y }, home] : [{ x, y }]) {
      things.push({ what, gap: gapTo(art, at, flip), center: { x: at.x, y: at.y - tall / 2 }, kind: 'persona', depth: at.y, reaches: reaches(at) });
    }
    const bubble = { x, y: y - tall - BUBBLE.above };
    if (!session.state.talks[id]) things.push({ what, gap: gapToDisc(bubble, BUBBLE.height / 2), center: bubble, kind: 'persona', depth: y, reaches: reaches({ x, y }) });
  }
  for (const item of session.itemsInSight) {
    things.push({ what: { kind: 'item', id: item.id, using }, gap: gapTo(seen.itemArt(item), item), center: { x: item.x, y: item.y - 8 }, kind: 'objeto', depth: item.y, reaches: reaches(item) });
  }

  let open = !seen.hero || gapTo(seen.hero.art, seen.hero, seen.hero.flip)(p, 0) > 0;
  map.furniture.forEach((f, index) => {
    if (f.hidden) return;
    const art = seen.furnitureArt(f);
    const { flat, rug } = defOf(f, furnitureDefs);
    const ground = rug || flat === 'dintel';
    const toDrawing = gapTo(art, f);
    if (!ground && toDrawing(p, 0) === 0) open = false;
    if (!session.furnitureReaction(index, using)) return;
    const shine = seen.shineOf(index);
    const toShine = shine && gapToDisc(shine, SHINE);
    things.push({
      what: { kind: 'furniture', index, using },
      gap: (at, max) => Math.min(toDrawing(at, max), toShine?.(at, max) ?? Infinity),
      center: { x: f.x, y: f.y - art.h / 2 },
      kind: ground ? 'suelo' : 'mueble',
      depth: f.y,
      reaches: reaches({ x: f.x, y: f.y - 1 }, f.room),
    });
  });
  return pick(p, zoom, things, open) ?? { kind: 'floor', ...p };
}
