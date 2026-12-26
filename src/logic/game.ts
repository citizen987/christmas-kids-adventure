import type { GameState } from './save/state.ts';
import { castClauses, type ConditionContext } from './story/conditions.ts';
import { Story } from './story/story.ts';
import { COMPANION } from './story/types.ts';
import type { Content, MapData, Thing } from './types.ts';
import type { SizeOf } from './world/stand.ts';
import { settle, stateOf } from './world/things.ts';
import { World } from './world/world.ts';

/** El contenido del juego listo para jugar con uno u otro protagonista. */
export class Game {
  private readonly maps = new Map<string, MapData>();
  /** El último de cada protagonista: rehacerlo cuesta unas centésimas. */
  private readonly worlds = new Map<string, { key: string; world: World }>();

  /** `sizeOf`: lo que mide cada dibujo. Sin él, cada mueble mide lo que ocupa en el suelo. */
  constructor(readonly content: Content, readonly sizeOf: SizeOf = () => undefined) {}

  get heroes(): string[] {
    return this.content.heroes;
  }

  /** El primero es el original. */
  get languages(): string[] {
    return this.content.languages.map((l) => l.id);
  }

  companionOf(hero: string): string {
    return this.heroes.find((h) => h !== hero)!;
  }

  /** Los nombres propios son iguales en todos los idiomas. */
  defaultName(hero: string): string {
    return this.content.texts[this.languages[0]][`char.${hero}`];
  }

  /** Todos los personajes menos quien juega. */
  peopleFor(hero: string): string[] {
    return this.mapFor(hero).characters.map((c) => c.id);
  }

  contextFor(state: GameState): ConditionContext {
    return {
      state,
      rooms: this.content.map.rooms.map((r) => r.id),
      people: this.peopleFor(state.hero),
      collections: Object.fromEntries(this.content.collections.map((c) => [c.id, c.items])),
    };
  }

  /** El escenario tal como está en ese momento de la partida. Si no ha cambiado, devuelve el mismo. */
  worldFor(state: GameState): World {
    const map = this.mapFor(state.hero);
    const context = this.contextFor(state);
    const statesOf = (things: Thing[]) => things.map((t) => stateOf(t, context));
    const [characters, items, furniture] = [map.characters, map.items, map.furniture].map(statesOf);
    const key = [characters, items, furniture].join('|');
    const last = this.worlds.get(state.hero);
    if (last?.key === key) return last.world;
    const world = new World({
      ...map,
      characters: map.characters.map((c, i) => settle(c, characters[i])),
      items: map.items.map((c, i) => settle(c, items[i])),
      furniture: map.furniture.map((c, i) => settle(c, furniture[i])),
    }, this.content.furniture);
    this.worlds.set(state.hero, { key, world });
    return world;
  }

  storyFor(hero: string): Story {
    return new Story(this.content.story, { hero, companion: this.companionOf(hero) });
  }

  /** El mapa con los papeles repartidos. */
  private mapFor(hero: string): MapData {
    let map = this.maps.get(hero);
    if (!map) {
      const name = (id: string) => (id === COMPANION ? this.companionOf(hero) : id);
      // «acompanante_sentado» es la postura de quien acompañe.
      const look = (id: string) => (id.startsWith(`${COMPANION}_`) ? this.companionOf(hero) + id.slice(COMPANION.length) : id);
      const cast = <T extends Thing>(thing: T): T =>
        (thing.states ? { ...thing, states: thing.states.map((s) => ({ ...s, when: castClauses(s.when, name), ...(s.look && { look: look(s.look) }) })) } : thing);
      const { characters, items, furniture } = this.content.map;
      this.maps.set(hero, map = {
        ...this.content.map,
        characters: characters.map((c) => cast({ ...c, id: name(c.id) })),
        items: items.map(cast),
        furniture: furniture.map(cast),
      });
    }
    return map;
  }
}
