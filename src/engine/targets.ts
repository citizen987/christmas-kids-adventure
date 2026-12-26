/** Qué hay bajo el dedo, según lo que se ve en pantalla. */
import type { Session, Target } from '../logic/session.ts';
import { targetAt, type Person, type Seen } from '../logic/touchables.ts';
import type { Point } from '../logic/types.ts';
import type { Actor } from './actor.ts';
import { picture, type FurnitureSprites } from './furniture.ts';
import type { Silhouettes } from './silhouette.ts';

interface Drawn { session: Session; hero: Actor; actors: ReadonlyMap<string, Actor>; furniture: FurnitureSprites; silhouettes: Silhouettes }

/** Dónde está, en cada momento, el centro de todo lo que ahora responde al tocarlo: hay quien pasea. No tiene en cuenta el objeto elegido: sería chivar la solución. */
export function touchables({ session, actors, furniture }: Drawn): (() => Point)[] {
  return [
    ...[...actors.values()].filter((a) => a.visible).map(({ sprite, tall }) => () => ({ x: sprite.x, y: sprite.y - tall / 2 })),
    ...session.itemsInSight.map(({ x, y }) => () => ({ x, y: y - 8 })),
    ...furniture.responsive.map((p) => () => p),
  ];
}

/** `zoom`: píxeles CSS por píxel del escenario. */
export function targetUnder(finger: Point, zoom: number, { session, hero, actors, furniture, silhouettes }: Drawn, using?: string): Target {
  const person = (id: string, { sprite, tall, home }: Actor): Person => ({
    id, x: sprite.x, y: sprite.y, tall, flip: sprite.flipX, art: silhouettes.of(sprite.frame.name), ...(home.roams && { home }),
  });
  const seen: Seen = {
    hero: person(session.state.hero, hero),
    people: [...actors].filter(([, a]) => a.visible).map(([id, a]) => person(id, a)),
    furnitureArt: (f) => silhouettes.of(picture(f)),
    itemArt: ({ id, look = id }) => silhouettes.of(`objeto/${look}`),
    shineOf: (index) => furniture.shineAt(index),
  };
  return targetAt(finger, zoom, session, seen, using);
}
