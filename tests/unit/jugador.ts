/** Juega sola: prueba en un orden al azar todo lo que se puede hacer, hasta que nada cambia. */
import type { Game } from '../../src/logic/game.ts';
import type { GameState } from '../../src/logic/save/state.ts';
import type { Session, Target } from '../../src/logic/session.ts';
import type { Scene } from '../../src/logic/story/types.ts';
import { center, start } from './ayudas.ts';

/** Azar que se puede repetir: la misma semilla da la misma partida. */
function dice(seed: number) {
  let a = seed * 0x9e3779b9;
  return (n: number) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

/** Lo que cuenta como avanzar: no dónde se está ni cuántas veces se ha hablado. */
const signature = ({ pos: _, facing: __, talks, ...rest }: GameState) => JSON.stringify([Object.keys(talks).sort(), rest]);

/** Todo lo que podría cambiar algo si se tocara ahora. */
function options(s: Session): { name: string; target: Target }[] {
  const { state, world: { map, characters } } = s;
  const out: { name: string; target: Target }[] = [];
  const useful = (scene?: Scene) => !!scene && (!state.seen.includes(scene.id) || scene.effects.length > 0);
  const add = (name: string, target: Target, always = false) => {
    if (always || useful(s.sceneAt(target))) out.push({ name, target });
  };
  for (const r of map.rooms) add(`ir a ${r.id}`, { kind: 'floor', ...center(r.shapes[0]) }, !state.visitedRooms.includes(r.id) || useful(s.sceneOnEntering(r.id)));
  for (const { id } of characters) add(`hablar con ${id}`, { kind: 'character', id }, !state.talks[id]);
  for (const { id } of s.itemsInWorld) add(`coger ${id}`, { kind: 'item', id }, true);
  map.furniture.forEach((f, index) => { if (s.furnitureReaction(index)) add(`tocar ${f.type}`, { kind: 'furniture', index }); });
  for (const using of state.inventory) {
    for (const { id } of characters) add(`usar ${using} con ${id}`, { kind: 'character', id, using });
    for (const { id } of s.itemsInWorld) add(`usar ${using} con ${id}`, { kind: 'item', id, using });
    map.furniture.forEach((f, index) => { if (s.furnitureReaction(index, using)) add(`usar ${using} con ${f.type}`, { kind: 'furniture', index, using }); });
  }
  return out;
}

export interface Playthrough { finished: boolean; seen: string[]; steps: string[]; missing: string }

/**
 * Cómo elige. En las partidas impares, al azar en cada paso. En las pares, con preferencias fijas:
 * siempre lo que más le gusta, y así hay cosas que deja para el final, como haría una persona.
 */
function chooser(seed: number) {
  const pick = dice(seed);
  if (seed % 2) return <T>(left: T[]) => left[pick(left.length)];
  const taste = new Map<string, number>();
  const like = ({ name }: { name: string }) => {
    if (!taste.has(name)) taste.set(name, pick(1e6));
    return taste.get(name)!;
  };
  return <T extends { name: string }>(left: T[]) => left.reduce((best, o) => (like(o) > like(best) ? o : best));
}

export function play(game: Game, hero: string, seed: number): Playthrough {
  const choose = chooser(seed);
  const s = start(hero, game);
  const steps: string[] = [];
  /** Lo ya probado sin que cambiara nada desde entonces. */
  let tried = new Set<string>();
  while (steps.length < 1000) {
    const left = options(s).filter((o) => !tried.has(o.name));
    if (left.length === 0) break;
    const { name, target } = choose(left);
    const before = signature(s.state);
    const walk = (to: Target) => {
      s.tap(to);
      for (let i = 0; i < 2000 && s.moving; i++) s.update(0.1, 100);
    };
    // Para entrar en una estancia hay que venir de otra.
    const here = s.world.roomAt(s.state.pos)?.id;
    if (name === `ir a ${here}`) walk({ kind: 'floor', ...center(s.world.map.rooms.find((r) => r.id !== here)!.shapes[0]) });
    walk(target);
    if (signature(s.state) === before) tried.add(name);
    else {
      steps.push(name);
      tried = new Set();
    }
  }
  const { state } = s;
  const rooms = s.world.map.rooms.map((r) => r.id).filter((id) => !state.visitedRooms.includes(id));
  const people = game.peopleFor(hero).filter((id) => !state.talks[id]);
  return {
    finished: state.finished, seen: state.seen, steps,
    missing: `sin visitar: ${rooms.join(', ') || 'nada'}; sin saludar: ${people.join(', ') || 'nadie'}; lleva: ${state.inventory.join(', ') || 'nada'}`,
  };
}

/**
 * Juega varias partidas distintas. Se para cuando ya han salido todas las escenas, y como
 * poco juega `min`. Devuelve los fallos, explicados.
 */
export function explore(game: Game, min = 4, max = 120): string[] {
  const unseen = new Set(game.content.story.scenes.map((s) => s.id));
  for (let seed = 1; seed <= max && (seed <= min || unseen.size > 0); seed++) {
    const hero = game.heroes[(seed >> 1) % game.heroes.length];
    const { finished, seen, steps, missing } = play(game, hero, seed);
    for (const id of seen) unseen.delete(id);
    if (!finished) return [`Partida ${seed}, con ${hero}: se queda atascada (${missing}).\nLo que ha hecho: ${steps.join(' → ')}`];
  }
  return unseen.size ? [`Escenas que no han salido en ${max} partidas: ${[...unseen].join(', ')}`] : [];
}
