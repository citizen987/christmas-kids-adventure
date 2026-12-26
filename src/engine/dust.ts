/** Nubecillas a los pies de quien anda: polvo dentro de casa, nieve al aire libre y virutas en el hielo. */
import type * as Phaser from 'phaser';
import { groundAt } from '../logic/world/soundscape.ts';
import type { World } from '../logic/world/world.ts';
import { calm } from '../motion.ts';
import type { Actor } from './actor.ts';

/** Píxeles andados entre una y otra. */
const STRIDE = 10;
const LIFE = 0.6;
const FRAMES = 3;

interface Puff { image: Phaser.GameObjects.Image; kind: string; age: number; side: number }
interface Trail { x: number; y: number; side: number }

export class Dust {
  private readonly puffs: Puff[] = [];
  private readonly trails = new Map<Actor, Trail>();

  constructor(private readonly scene: Phaser.Scene, private readonly world: World) {}

  /** Alguien está andando. Levanta una nubecilla cada pocos pasos, a un lado y a otro. */
  follow(actor: Actor): void {
    if (calm.matches || !actor.visible) return;
    const at = { x: actor.sprite.x, y: actor.sprite.y - 3 };
    const last = this.trails.get(actor);
    if (last && Math.hypot(at.x - last.x, at.y - last.y) < STRIDE) return;
    const side = last ? -last.side : 1;
    this.trails.set(actor, { ...at, side });
    if (last) this.raise(at, side);
  }

  update(seconds: number): void {
    for (const puff of this.puffs) {
      if (!puff.image.visible) continue;
      puff.age += seconds;
      const t = puff.age / LIFE;
      if (t >= 1) { puff.image.setVisible(false); continue; }
      puff.image.setFrame(`efecto/${puff.kind}_${Math.floor(t * FRAMES) + 1}`).setAlpha(Math.min(1, 1.6 * (1 - t)));
      puff.image.x += puff.side * 10 * seconds;
      puff.image.y -= 5 * seconds;
    }
  }

  /** Alguien se ha impulsado en el hielo con el pie de ese lado. */
  scrape(actor: Actor, side: number): void {
    if (!calm.matches && actor.visible) this.raise({ x: actor.sprite.x, y: actor.sprite.y - 3 }, side);
  }

  /** Una nubecilla ahí mismo. */
  raise({ x, y }: { x: number; y: number }, side: number): void {
    let puff = this.puffs.find((p) => !p.image.visible);
    if (!puff) this.puffs.push(puff = { image: this.scene.add.image(0, 0, 'atlas', 'efecto/polvo_1'), kind: '', age: 0, side });
    Object.assign(puff, { kind: !this.world.isOpen({ x, y }) ? 'polvo' : groundAt(this.world, { x, y }) === 'hielo' ? 'hielo' : 'nieve', age: 0, side });
    puff.image.setPosition(x + side * 8, y).setDepth(y + 0.1).setVisible(true);
  }
}
