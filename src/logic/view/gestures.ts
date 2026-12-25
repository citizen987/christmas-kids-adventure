/**
 * Convierte lo que hacen los dedos en gestos: tocar, mantener, arrastrar o pellizcar. No sabe qué hay debajo
 * ni de dónde vienen los dedos, así que vale para cualquier juego. Medidas en píxeles CSS.
 */
import type { Point } from '../types.ts';

/** Lo que puede temblar un dedo sin que deje de ser un toque. Holgado: juegan niños. */
export const SLOP = 12;
/** A partir de aquí, un dedo quieto no es un toque lento. */
export const HOLD_MS = 500;
/** La velocidad al soltar se mide en estos últimos milisegundos. */
const FLICK_MS = 80;

export interface Pinch { factor: number; at: Point; by: Point }

export interface GestureHandlers {
  /** Se levanta el dedo sin haberlo movido. */
  onTap(at: Point): void;
  /** El dedo lleva un rato quieto. Al levantarlo no cuenta como toque. */
  onHold(at: Point): void;
  /** El dedo se ha movido `by` desde la última vez. */
  onDrag(by: Point): void;
  /** Se suelta tras arrastrar. `velocity`, en píxeles por segundo. */
  onRelease(velocity: Point): void;
  /** Dos dedos se separan (`factor` > 1) o se juntan (< 1) alrededor de `at`, que se ha movido `by`. */
  onPinch(pinch: Pinch): void;
  /** Se levanta uno de los dos dedos. */
  onPinchEnd(): void;
}

type Mode = 'idle' | 'press' | 'hold' | 'drag' | 'pinch' | 'ignore';

/** Por debajo de esta separación, dos dedos se tocan y la medida baila. */
const CLOSEST = 20;

export class Gestures {
  /** Dónde está cada dedo, por orden de llegada. */
  private readonly fingers = new Map<number, Point>();
  private mode: Mode = 'idle';
  private start: Point = { x: 0, y: 0 };
  private trail: (Point & { time: number })[] = [];

  constructor(private readonly handlers: GestureHandlers) {}

  down(id: number, at: Point, time: number): void {
    this.fingers.set(id, at);
    if (this.fingers.size === 2) {
      this.give();
      this.mode = 'pinch';
    }
    // Un tercer dedo no cuenta: suele ser la palma.
    if (this.fingers.size > 1) return;
    this.mode = 'press';
    this.start = at;
    this.trail = [{ ...at, time }];
  }

  move(id: number, at: Point, time: number): void {
    if (!this.fingers.has(id)) return;
    if (this.mode === 'pinch') return this.pinch(id, at);
    this.fingers.set(id, at);
    if (this.mode !== 'press' && this.mode !== 'hold' && this.mode !== 'drag') return;
    if (this.mode !== 'drag') {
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

  /** Hay que llamarlo cuando pasen `HOLD_MS` desde que baja un dedo: quieto, no avisa de nada. */
  wait(time: number): void {
    if (this.mode !== 'press' || time - this.trail[0].time < HOLD_MS) return;
    this.mode = 'hold';
    this.handlers.onHold(this.start);
  }

  up(id: number, at: Point, time: number): void {
    if (!this.fingers.has(id)) return;
    const { mode } = this;
    this.lift(id);
    if (mode === 'press') this.handlers.onTap(at);
    if (mode === 'drag') this.handlers.onRelease(this.velocity(time));
  }

  /** El navegador se queda con el dedo, por ejemplo para volver atrás: no cuenta como toque. */
  cancel(id: number): void {
    if (!this.fingers.has(id)) return;
    if (this.mode !== 'pinch') this.give();
    this.lift(id);
  }

  private lift(id: number): void {
    const inPinch = this.mode === 'pinch' && this.pair.includes(id);
    this.fingers.delete(id);
    if (inPinch) {
      // El dedo que queda no arrastra ni toca: casi nunca se levantan los dos a la vez.
      this.mode = 'ignore';
      this.handlers.onPinchEnd();
    }
    if (this.fingers.size === 0) this.mode = 'idle';
  }

  /** Los dos primeros dedos, que son los que pellizcan. */
  private get pair(): number[] {
    return [...this.fingers.keys()].slice(0, 2);
  }

  private pinch(id: number, at: Point): void {
    const measure = () => {
      const [a, b] = this.pair.map((i) => this.fingers.get(i)!);
      return { gap: Math.max(CLOSEST, Math.hypot(a.x - b.x, a.y - b.y)), at: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    };
    const before = measure();
    this.fingers.set(id, at);
    const now = measure();
    this.handlers.onPinch({ factor: now.gap / before.gap, at: now.at, by: { x: now.at.x - before.at.x, y: now.at.y - before.at.y } });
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
