/** Adónde va el protagonista: un resplandor en lo que se ha tocado o, si es el suelo, un círculo igual de dorado. Dura hasta que llega. */
import type * as Phaser from 'phaser';
import type { Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import type { Actor } from './actor.ts';
import type { FurnitureSprites } from './furniture.ts';
import { Glow, lightOf, type Lit } from './glow.ts';
import type { ItemSprites } from './items.ts';
import { Mark } from './mark.ts';
import type { Silhouettes } from './silhouette.ts';

interface Drawn { actors: ReadonlyMap<string, Actor>; items: ItemSprites; furniture: FurnitureSprites }

export class Goal {
  private readonly glow: Glow;
  /** La última es la de ahora; las demás se están cerrando. */
  private marks: Mark[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly session: Session, silhouettes: Silhouettes, private readonly drawn: Drawn) {
    this.glow = new Glow(scene, silhouettes);
  }

  /** ¿Hay algo iluminado? */
  get lit(): boolean {
    return !!this.chosen;
  }

  /** Dónde está el círculo, mientras se va hacia él. */
  get marked(): Point | undefined {
    return this.marks.find((m) => !m.closing)?.at;
  }

  /** Se acaba de tocar algo, y se irá hasta `at`. */
  set(at: Point): void {
    for (const mark of this.marks) mark.close();
    if (!this.chosen) this.marks.push(new Mark(this.scene, at));
  }

  update(seconds: number, time: number): void {
    this.glow.update(seconds, time, this.chosen);
    if (!this.session.heading) for (const mark of this.marks) mark.arrive();
    this.marks = this.marks.filter((mark) => mark.update(seconds));
  }

  private get chosen(): Lit | undefined {
    const { session: { heading }, drawn: { actors, items, furniture } } = this;
    if (heading?.kind === 'furniture') return furniture.light(heading.index);
    if (heading?.kind === 'item') return items.light(heading.id);
    const actor = heading?.kind === 'character' ? actors.get(heading.id) : undefined;
    return actor?.visible ? lightOf(actor.sprite) : undefined;
  }
}
