/** Un pájaro de paso: se posa cerca del protagonista, da saltitos y se va volando si se le acercan. */
import type { Point } from '../types.ts';

/** Donde puede posarse. `x`, `y`: el pie de lo que lo sostiene; `height`: a qué altura quedan sus patas. */
export interface Perch extends Point { height: number }

/** Más cerca que esto, se asusta. */
export const SCARE = 42;
/** Se posa donde se le vea: ni encima del protagonista ni fuera de la pantalla, también con el móvil tumbado. */
const NEAR = 60;
const SIGHT = { x: 100, y: 95 };
const SPEED = 130;
/** De dónde viene y adónde va: por encima y fuera de lo que se ve. */
const BEYOND = { x: 270, y: 170 };
/** Cuánto se comba el vuelo entre dos sitios. */
const ARC = 18;
/** Segundos entre una visita y otra, y lo que se queda en cada sitio. */
const FIRST = [2, 4] as const;
const AWAY = [7, 14] as const;
const STAY = [5, 9] as const;

interface Flight { from: Point; to: Point; perch?: Perch; time: number; length: number }

export class Bird {
  /** Dónde se dibujan sus patas. */
  readonly at: Point = { x: 0, y: 0 };
  /** Mira a la izquierda. */
  left = false;
  /** Donde está posado. */
  perch?: Perch;
  private flight?: Flight;
  private wait: number;
  private readonly random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
    this.wait = this.between(FIRST);
  }

  get flying(): boolean {
    return !!this.flight;
  }

  get visible(): boolean {
    return !!this.flight || !!this.perch;
  }

  /**
   * Avanza. `hero` falta si el protagonista no está al aire libre: entonces no viene, y si estaba, se va.
   * Devuelve `lands` al posarse y `leaves` al echar a volar.
   */
  update(seconds: number, hero: Point | undefined, perches: readonly Perch[]): 'lands' | 'leaves' | undefined {
    if (this.flight) return this.fly(this.flight, seconds);
    if (this.perch && (!hero || gap(this.perch, hero) < SCARE)) return this.scare(hero);
    this.wait -= seconds;
    if (this.wait > 0 || (!hero && !this.perch)) return undefined;
    const next = hero && this.choose(hero, perches);
    // De un sitio va a otro o se marcha.
    if (this.perch) {
      if (!next || this.random() < 0.4) return this.scare(hero);
      this.start(next, next);
      return 'leaves';
    }
    if (!next) this.wait = 1;
    else {
      const side = this.random() < 0.5 ? -1 : 1;
      Object.assign(this.at, { x: next.x + side * BEYOND.x, y: next.y - next.height - BEYOND.y });
      this.start(next, next);
    }
    return undefined;
  }

  /** Se va volando, hacia el lado contrario a `from`. */
  scare(from?: Point): 'leaves' | undefined {
    if (!this.perch) return undefined;
    const side = from ? Math.sign(this.at.x - from.x) || 1 : 1;
    this.start({ x: this.at.x + side * BEYOND.x, y: this.at.y - BEYOND.y, height: 0 });
    return 'leaves';
  }

  private fly(flight: Flight, seconds: number): 'lands' | undefined {
    const { from, to, perch, length } = flight;
    flight.time += seconds;
    const t = Math.min(1, flight.time / length);
    // Frena al llegar; al irse, coge velocidad.
    const eased = perch ? 1 - (1 - t) ** 2 : t * (0.5 + t / 2);
    this.at.x = from.x + (to.x - from.x) * eased;
    this.at.y = from.y + (to.y - from.y) * eased - Math.sin(Math.PI * eased) * (perch ? ARC : 0);
    if (t < 1) return undefined;
    this.flight = undefined;
    this.perch = perch;
    this.wait = this.between(perch ? STAY : AWAY);
    return perch && 'lands';
  }

  private start(goal: Perch, perch?: Perch): void {
    const from = { ...this.at };
    const to = { x: goal.x, y: goal.y - goal.height };
    this.left = to.x < from.x;
    this.perch = undefined;
    this.flight = { from, to, perch, time: 0, length: Math.max(0.5, gap(from, to) / SPEED) };
  }

  private choose(hero: Point, perches: readonly Perch[]): Perch | undefined {
    const good = perches.filter((p) => p !== this.perch && inSight(p, hero));
    return good[Math.floor(this.random() * good.length)];
  }

  private between([from, to]: readonly [number, number]): number {
    return from + this.random() * (to - from);
  }
}

/** Cuenta dónde queda el pájaro, no el pie: en un árbol alto puede estar mucho más arriba. */
export const inSight = (p: Perch, hero: Point): boolean =>
  gap(p, hero) >= NEAR && Math.abs(p.x - hero.x) <= SIGHT.x && Math.abs(p.y - p.height - hero.y) <= SIGHT.y;

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
