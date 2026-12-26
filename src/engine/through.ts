/** Transparenta poco a poco los muebles que tapan al protagonista. */
import type { Session } from '../logic/session.ts';
import { Cover, type Art } from '../logic/world/cover.ts';
import type { FurniturePlacement } from '../logic/types.ts';
import { calm } from '../motion.ts';
import type { Actor } from './actor.ts';
import { picture, type FurnitureSprites } from './furniture.ts';
import type { Silhouettes } from './silhouette.ts';

const FADED = 0.45;
const FADE_SECONDS = 0.2;

export class Through {
  private readonly cover = new Cover();
  /** Opacidad de los que no están enteros. */
  private readonly levels = new Map<number, number>();

  constructor(private readonly silhouettes: Silhouettes, private readonly session: Session, private readonly furniture: FurnitureSprites) {}

  update(seconds: number, { sprite, tall }: Actor): void {
    const { map, furnitureDefs } = this.session.world;
    const through = this.cover.update({ x: sprite.x, y: sprite.y - 3 }, tall, map.furniture, furnitureDefs, this.artOf);
    for (const index of through) if (!this.levels.has(index)) this.levels.set(index, 1);
    const step = calm.matches ? 1 : (seconds / FADE_SECONDS) * (1 - FADED);
    for (const [index, level] of this.levels) {
      const next = through.has(index) ? Math.max(FADED, level - step) : Math.min(1, level + step);
      this.furniture.fade(index, next);
      if (next === 1) this.levels.delete(index);
      else this.levels.set(index, next);
    }
  }

  private readonly artOf = (f: FurniturePlacement): Art => this.silhouettes.of(picture(f));
}
