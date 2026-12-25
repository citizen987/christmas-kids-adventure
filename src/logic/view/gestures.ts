/**
 * Convierte lo que hacen los dedos en gestos: tocar o arrastrar. No sabe qué hay debajo
 * ni de dónde vienen los dedos, así que vale para cualquier juego. Medidas en píxeles CSS.
 */
import type { Point } from '../types.ts';

/** Lo que puede temblar un dedo sin que deje de ser un toque. Holgado: juegan niños. */
export const SLOP = 12;
/** La velocidad al soltar se mide en estos últimos milisegundos. */
const FLICK_MS = 80;

export interface GestureHandlers {
  /** Se levanta el dedo sin haberlo movido. */
  onTap(at: Point): void;
  /** El dedo se ha movido `by` desde la última vez. */
  onDrag(by: Point): void;
  /** Se suelta tras arrastrar. `velocity`, en píxeles por segundo. */
  onRelease(velocity: Point): void;
}

type Mode = 'idle' | 'press' | 'drag' | 'ignore';

export class Gestures {
  private readonly fingers = new Set<number>();
  private mode: Mode = 'idle';
  private start: Point = { x: 0, y: 0 };
  private trail: (Point & { time: number })[] = [];

  constructor(private readonly handlers: GestureHandlers) {}

  down(id: number, at: Point, time: number): void {
    this.fingers.add(id);
    // Con dos dedos no se toca ni se arrastra nada hasta levantar los dos.
    if (this.fingers.size > 1) return this.give();
    this.mode = 'press';
    this.start = at;
    this.trail = [{ ...at, time }];
  }

  move(id: number, at: Point, time: number): void {
    if (!this.fingers.has(id) || (this.mode !== 'press' && this.mode !== 'drag')) return;
    if (this.mode === 'press') {
      if (Math.hypot(at.x - this.start.x, at.y - this.start.y) <= SLOP) return;
      // Se cuenta desde aquí: si no, la vista pegaría un salto al arrancar.
      this.mode = 'drag';
      this.trail = [{ ...at, time }];
      return;
    }
    const last = this.trail.at(-1)!;
    this.trail.push({ ...at, time });
    this.trail = this.trail.filter((p) => time - p.time <= FLICK_MS);
    this.handlers.onDrag({ x: at.x - last.x, y: at.y - last.y });
  }

  up(id: number, at: Point, time: number): void {
    if (!this.fingers.delete(id)) return;
    const { mode } = this;
    if (this.fingers.size === 0) this.mode = 'idle';
    if (mode === 'press') this.handlers.onTap(at);
    if (mode === 'drag') this.handlers.onRelease(this.velocity(time));
  }

  /** El navegador se queda con el dedo, por ejemplo para volver atrás: no cuenta como toque. */
  cancel(id: number): void {
    if (!this.fingers.delete(id)) return;
    this.give();
    if (this.fingers.size === 0) this.mode = 'idle';
  }

  private give(): void {
    if (this.mode === 'drag') this.handlers.onRelease({ x: 0, y: 0 });
    this.mode = 'ignore';
  }

  private velocity(time: number): Point {
    const recent = this.trail.filter((p) => time - p.time <= FLICK_MS);
    if (recent.length < 2) return { x: 0, y: 0 };
    const [first, last] = [recent[0], recent.at(-1)!];
    const seconds = Math.max(time - first.time, 1) / 1000;
    return { x: (last.x - first.x) / seconds, y: (last.y - first.y) / seconds };
  }
}
