/** Las posturas de patinar: un impulso con cada pie y, al frenar, dejarse llevar con los brazos abiertos. */
import type { Skating } from '../logic/world/glide.ts';
import { calm } from '../motion.ts';

/** Dibujos de `assets/scripts/personajes/patinaje.mjs`: uno para dejarse llevar y tres por impulso. */
const COAST = 0;
const FRAMES = 3;
/** Lo que dura cada impulso. */
const PUSH_SECONDS = 0.36;
/** Al parar, lo que tarda en bajar los brazos. */
const BALANCE = 0.25;

export class Skate {
  private skating?: Skating;
  private time = 0;
  private rest = 0;
  private strokes = 0;
  /** Acaba de empezar un impulso. */
  pushed = false;

  /** `moving`: si anda. Al salir del hielo andando no hay nada que equilibrar. */
  update(seconds: number, skating: Skating | undefined, moving = false): void {
    this.pushed = false;
    this.rest = skating ? BALANCE : moving ? 0 : Math.max(0, this.rest - seconds);
    if (skating) {
      this.time = this.skating ? this.time + seconds : 0;
      const strokes = Math.floor(this.time / PUSH_SECONDS) + 1;
      this.pushed = this.skating ? strokes > this.strokes && skating === 'pushes' : true;
      this.strokes = strokes;
    }
    this.skating = skating;
  }

  /** ¿Se le ve patinar? */
  get on(): boolean {
    return !!this.skating || this.rest > 0;
  }

  /** ¿Se está moviendo por el hielo? */
  get moving(): boolean {
    return !!this.skating;
  }

  /** Está dando impulso con un pie. Si no, va con los dos en el suelo. */
  get pushing(): boolean {
    return this.skating === 'pushes' && !calm.matches;
  }

  /** Pie que empuja: 1, el derecho; -1, el izquierdo. */
  get side(): 1 | -1 {
    return this.strokes % 2 ? 1 : -1;
  }

  /** Por dónde va el impulso, de 0 a 1. */
  get part(): number {
    return (this.time / PUSH_SECONDS) % 1;
  }

  get pose(): number {
    if (!this.pushing) return COAST;
    return 1 + (this.side > 0 ? 0 : FRAMES) + Math.floor(this.part * FRAMES);
  }
}
