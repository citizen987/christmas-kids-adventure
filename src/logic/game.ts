import { Story } from './story/story.ts';
import { COMPANION } from './story/types.ts';
import type { Content } from './types.ts';
import { World } from './world/world.ts';

/** El contenido del juego listo para jugar con uno u otro protagonista. */
export class Game {
  private readonly worlds = new Map<string, World>();

  constructor(readonly content: Content) {}

  get heroes(): string[] {
    return this.content.heroes;
  }

  companionOf(hero: string): string {
    return this.heroes.find((h) => h !== hero)!;
  }

  defaultName(hero: string): string {
    return this.content.texts[`char.${hero}`];
  }

  worldFor(hero: string): World {
    let world = this.worlds.get(hero);
    if (!world) {
      const { map, furniture } = this.content;
      const characters = map.characters.map((c) => ({ ...c, id: c.id === COMPANION ? this.companionOf(hero) : c.id }));
      this.worlds.set(hero, world = new World({ ...map, characters }, furniture));
    }
    return world;
  }

  storyFor(hero: string): Story {
    return new Story(this.content.story, { hero, companion: this.companionOf(hero) });
  }
}
