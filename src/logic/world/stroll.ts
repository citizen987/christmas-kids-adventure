/** Paseo corto de un animal alrededor de su sitio. Cuando se acerca alguien, vuelve a casa y espera allí. */
import type { Point } from '../types.ts';

const PACE = 24;
const HURRY = 60;
/** Segundos parado entre un paseo y otro. */
const REST = [1.5, 4.5] as const;
/** Más a los lados que arriba y abajo: de perfil se ve mejor que anda. */
const FLAT = 0.35;

export class Stroll {
  readonly at: Point;
  private goal: Point;
  private wait: number;

  private readonly home: Point;
  private readonly radius: number;
  private readonly clear: (p: Point) => boolean;
  private readonly random: () => number;

  /** `clear`: ¿se puede ir de casa a ese punto y estar en él? */
  constructor(home: Point, radius: number, clear: (p: Point) => boolean, random: () => number = Math.random) {
    this.home = { x: home.x, y: home.y };
    this.at = { ...this.home };
    this.goal = this.home;
    this.radius = radius;
    this.clear = clear;
    this.random = random;
    this.wait = this.pause();
  }

  /** Avanza. Devuelve lo que se ha movido, o nada si está parado. */
  update(seconds: number, company: boolean): Point | undefined {
    if (company) {
      this.goal = this.home;
      this.wait = this.pause();
    }
    const dx = this.goal.x - this.at.x;
    const dy = this.goal.y - this.at.y;
    const gap = Math.hypot(dx, dy);
    if (gap > 0) {
      const step = Math.min(gap, (company ? HURRY : PACE) * seconds);
      this.at.x += (dx / gap) * step;
      this.at.y += (dy / gap) * step;
      return { x: dx, y: dy };
    }
    this.wait -= seconds;
    if (!company && this.wait <= 0) this.choose();
    return undefined;
  }

  private choose(): void {
    this.wait = this.pause();
    const angle = this.random() * Math.PI * 2;
    const goal = { x: this.home.x + Math.cos(angle) * this.radius, y: this.home.y + Math.sin(angle) * this.radius * FLAT };
    this.goal = this.clear(goal) ? goal : this.home;
  }

  private pause(): number {
    return REST[0] + this.random() * (REST[1] - REST[0]);
  }
}
