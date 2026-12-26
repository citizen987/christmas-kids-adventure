/** Qué hay bajo el dedo. */
import type { Session, Target } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import type { Actor } from './actor.ts';
import type { FurnitureSprites } from './furniture.ts';

/** Tamaño mínimo de la zona táctil, en píxeles CSS. */
const MIN_TOUCH = 44;

interface Touchables { session: Session; actors: ReadonlyMap<string, Actor>; furniture: FurnitureSprites; using?: string }

/** Dónde está, en cada momento, el centro de todo lo que ahora responde al tocarlo: hay quien pasea. No tiene en cuenta el objeto elegido: sería chivar la solución. */
export function touchables({ session, actors, furniture }: Touchables): (() => Point)[] {
  return [
    ...[...actors.values()].filter((a) => a.visible).map(({ sprite, tall }) => () => ({ x: sprite.x, y: sprite.y - tall / 2 })),
    ...session.itemsInSight.map(({ x, y }) => () => ({ x, y: y - 8 })),
    ...furniture.responsive.map((p) => () => p),
  ];
}

/** Centro del bocadillo respecto a la cabeza, y lo que mide. */
export const BUBBLE = { above: 7, height: 16 };

/** Lo más cercano al dedo gana, y personajes y objetos van antes que muebles. `zoom`: píxeles CSS por píxel del escenario. */
export function targetAt({ x, y }: Point, zoom: number, { session, actors, furniture, using }: Touchables): Target {
  const min = MIN_TOUCH / zoom / 2;
  let best: Target = { kind: 'floor', x, y };
  let bestGap = Infinity;
  const consider = (cx: number, cy: number, height: number, target: Target) => {
    const inX = Math.abs(x - cx) <= Math.max(10, min);
    const inY = Math.abs(y - cy) <= Math.max(height / 2, min);
    const gap = Math.hypot(x - cx, y - cy);
    if (inX && inY && gap < bestGap) {
      best = target;
      bestGap = gap;
    }
  };
  for (const [id, { visible, sprite, tall, home }] of actors) {
    if (!visible) continue;
    // Quien pasea también vale donde estaba hace un momento, que es adonde va a volver.
    for (const at of home.roams ? [sprite, home] : [sprite]) consider(at.x, at.y - tall / 2, tall, { kind: 'character', id, using });
    // El bocadillo también es él.
    if (!session.state.talks[id]) consider(sprite.x, sprite.y - tall - BUBBLE.above, BUBBLE.height, { kind: 'character', id, using });
  }
  for (const item of session.itemsInSight) consider(item.x, item.y - 8, 16, { kind: 'item', id: item.id, using });
  if (best.kind !== 'floor') return best;
  return furniture.at(x, y, min) ?? best;
}
