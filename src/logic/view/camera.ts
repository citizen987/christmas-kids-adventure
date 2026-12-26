/**
 * Qué trozo del escenario se ve. Sigue a alguien, o mira a otro lado si se arrastra, y vuelve.
 * No sabe de gráficos. `scale` son píxeles físicos de la pantalla por píxel del escenario.
 */
import type { Point } from '../types.ts';
import { framed, type Box } from './framing.ts';

export interface Size { w: number; h: number }

/** Lo que hay que enseñar. `other`: con quien habla; el mismo objeto mientras dure la conversación. `covered`: píxeles físicos que tapa la interfaz por abajo. */
export interface Shot { main: Box; other?: Box; covered: number }

/** Lo rápido que vuelve la vista, que se frena al soltarla y que cambia de distancia. */
const RETURN_RATE = 7;
const FRICTION = 5;
const ZOOM_RATE = 12;

export class Camera {
  /** Centro de la pantalla. Lo que la interfaz deja libre nunca enseña más allá del borde. */
  private at: Point;
  private scaleNow: number;
  private following = true;
  /** Punto de la pantalla que no se mueve al cambiar de distancia, contado desde el centro. */
  private pivot: Point = { x: 0, y: 0 };
  /** Lo que falta para alcanzar a quien se sigue. */
  private gap: Point = { x: 0, y: 0 };
  private velocity: Point = { x: 0, y: 0 };
  private other?: Box;
  /** Acaba de cambiar lo que se sigue: se va hacia allí poco a poco. */
  private turning = false;
  /** Lo que tapa la interfaz por abajo. Cambia poco a poco, salvo la primera vez y al girar el móvil. */
  private covered = 0;
  private settled = false;

  /** `outside`: píxeles dibujados por debajo del borde, lo máximo que se puede enseñar. `calm`: el móvil pide menos movimiento, así que no hay ni inercia ni deslizamientos. */
  constructor(private readonly world: Size, private readonly outside: number, private screen: Size, private goal: number, private readonly calm: () => boolean) {
    this.scaleNow = goal;
    this.at = { x: world.w / 2, y: world.h / 2 };
  }

  get scale(): number {
    return this.scaleNow;
  }

  /** Lo que se ve, en píxeles del escenario. */
  get view(): Size {
    return { w: Math.ceil(this.screen.w / this.scaleNow), h: Math.ceil(this.screen.h / this.scaleNow) };
  }

  /** Esquina de arriba a la izquierda. */
  get corner(): Point {
    const { w, h } = this.view;
    return { x: Math.round(this.at.x - w / 2), y: Math.round(this.at.y - h / 2) };
  }

  /** Ha cambiado la pantalla: se ajusta de golpe. */
  resize(screen: Size, scale: number): void {
    this.screen = screen;
    this.goal = this.scaleNow = scale;
    this.settled = false;
    this.at = this.inside(this.at);
  }

  /** Cambia de distancia poco a poco. */
  zoomTo(scale: number): void {
    this.goal = scale;
  }

  /** Cambia de distancia ya, siguiendo a los dedos: lo que hay bajo `at` no se mueve. `at`, en píxeles físicos. */
  zoomAround(scale: number, at: Point): void {
    this.following = false;
    this.velocity = { x: 0, y: 0 };
    this.pivot = { x: at.x - this.screen.w / 2, y: at.y - this.screen.h / 2 };
    this.goal = scale;
    this.rescale(scale);
  }

  /** `by`, en píxeles físicos: lo que está bajo el dedo va con él. */
  drag(by: Point): void {
    this.following = false;
    this.velocity = { x: 0, y: 0 };
    this.pivot = { x: 0, y: 0 };
    this.shift(-by.x / this.scaleNow, -by.y / this.scaleNow);
  }

  /** Sigue un poco por su cuenta al soltarla. */
  fling(velocity: Point): void {
    if (!this.following && !this.calm()) this.velocity = { x: -velocity.x / this.scaleNow, y: -velocity.y / this.scaleNow };
  }

  /** Vuelve a seguir a quien toca. */
  follow(): void {
    if (this.following) return;
    this.following = this.turning = true;
    this.pivot = { x: 0, y: 0 };
  }

  update(seconds: number, { main, other, covered }: Shot): void {
    const ease = (rate: number) => (this.calm() ? 0 : Math.exp(-rate * seconds));
    const missing = this.settled ? (this.covered - covered) * ease(RETURN_RATE) : 0;
    this.covered = Math.abs(missing) < 1 ? covered : covered + missing;
    this.settled = true;
    const scale = this.goal * (this.scaleNow / this.goal) ** ease(ZOOM_RATE);
    this.rescale(Math.abs(scale / this.goal - 1) < 0.01 ? this.goal : scale);
    if (other !== this.other) this.turning = true;
    this.other = other;
    if (this.following) {
      const target = this.target(main, other);
      if (this.turning) this.gap = { x: this.at.x - target.x, y: this.at.y - target.y };
      this.turning = false;
      const left = ease(RETURN_RATE);
      this.gap = Math.hypot(this.gap.x, this.gap.y) < 1 ? { x: 0, y: 0 } : { x: this.gap.x * left, y: this.gap.y * left };
      this.at = this.inside({ x: target.x + this.gap.x, y: target.y + this.gap.y });
      return;
    }
    this.shift(this.velocity.x * seconds, this.velocity.y * seconds);
    const left = ease(FRICTION);
    this.velocity = { x: this.velocity.x * left, y: this.velocity.y * left };
  }

  private rescale(scale: number): void {
    const slide = 1 / this.scaleNow - 1 / scale;
    this.scaleNow = scale;
    if (slide !== 0) this.shift(this.pivot.x * slide, this.pivot.y * slide);
  }

  private shift(x: number, y: number): void {
    this.at = this.inside({ x: this.at.x + x, y: this.at.y + y });
  }

  /** Dónde tiene que estar el centro de la pantalla para enseñar eso en el hueco libre. */
  private target(main: Box, other?: Box): Point {
    const { w, h } = this.view;
    const hidden = this.covered / this.scaleNow;
    const { x, y } = framed(main, { w, h: h - hidden }, other);
    return this.inside({ x, y: y + hidden / 2 });
  }

  /** El hueco libre: si cabe entero, centrado; si no, sin pasarse del borde. Debajo de la interfaz se ve lo de fuera, hasta donde esté dibujado. */
  private inside({ x, y }: Point): Point {
    const { w, h } = this.view;
    const hidden = this.covered / this.scaleNow;
    const axis = (center: number, view: number, size: number) =>
      (view >= size ? size / 2 : Math.min(size - view / 2, Math.max(view / 2, center)));
    const lowest = Math.max(this.world.h / 2, this.world.h + this.outside - h / 2);
    return { x: axis(x, w, this.world.w), y: Math.min(lowest, axis(y - hidden / 2, h - hidden, this.world.h) + hidden / 2) };
  }
}
