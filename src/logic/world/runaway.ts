/** Alguien que espera fuera de su sitio y, al ver llegar al protagonista, corre a esconderse en él. */
import type { Point } from '../types.ts';

/** Se le ve venir a esta distancia: lo bastante cerca para que en pantalla quepa también su escondite. */
const SIGHT = { x: 75, y: 75 };
const SPEED = 125;
/** Del susto da un brinco antes de echar a correr. */
const FRIGHT = 0.4;
const JUMP = 9;

export class Runaway {
  /** Donde pisa. */
  readonly at: Point;
  /** Cuánto está por encima del suelo. */
  height = 0;
  /** Píxeles rodados: hacia la derecha suman y hacia la izquierda restan. */
  rolled = 0;
  private readonly path: Point[];
  private fright?: number;

  constructor(from: Point, path: readonly Point[]) {
    this.at = { x: from.x, y: from.y };
    this.path = [...path];
  }

  /** Ya está a cubierto. */
  get gone(): boolean {
    return this.path.length === 0;
  }

  get running(): boolean {
    return !this.gone && this.fright !== undefined && this.fright >= FRIGHT;
  }

  /** Avanza. Devuelve `starts` al asustarse. */
  update(seconds: number, hero: Point): 'starts' | undefined {
    if (this.gone) return undefined;
    if (this.fright === undefined) {
      if (Math.abs(hero.x - this.at.x) > SIGHT.x || Math.abs(hero.y - this.at.y) > SIGHT.y) return undefined;
      this.fright = 0;
      return 'starts';
    }
    if (this.fright < FRIGHT) {
      this.fright += seconds;
      this.height = Math.sin(Math.PI * Math.min(1, this.fright / FRIGHT)) * JUMP;
      return undefined;
    }
    this.height = 0;
    let budget = SPEED * seconds;
    while (budget > 0 && this.path.length) {
      const [dx, dy] = [this.path[0].x - this.at.x, this.path[0].y - this.at.y];
      const gap = Math.hypot(dx, dy);
      const step = Math.min(gap, budget);
      budget -= step;
      this.rolled += (dx < 0 ? -1 : 1) * step;
      if (step === gap) Object.assign(this.at, this.path.shift());
      else {
        this.at.x += (dx / gap) * step;
        this.at.y += (dy / gap) * step;
      }
    }
    return undefined;
  }
}
