/** Une la cámara del juego con Phaser: tamaño del lienzo, lo que se ve y de qué punto es cada píxel. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { Camera, type Shot, type Size } from '../logic/view/camera.ts';
import type { Pinch } from '../logic/view/gestures.ts';
import { scalesFor, settled, within, type Scales } from '../logic/view/scales.ts';
import { calm } from '../motion.ts';

const density = () => window.devicePixelRatio || 1;
const physical = (): Size => ({ w: window.innerWidth * density(), h: window.innerHeight * density() });

/**
 * Lienzo de pocos píxeles, ampliado un número entero de píxeles físicos: nítido y barato.
 * Solo mientras cambia la distancia se amplía un poco más de lo que le toca.
 */
const canvasFor = (screen: Size, scale: number): Size => {
  const whole = Math.max(1, Math.floor(scale));
  return { w: Math.ceil(screen.w / whole), h: Math.ceil(screen.h / whole) };
};

/** Con lo que arranca Phaser. */
export function firstCanvas(world: Size) {
  const { near } = scalesFor(physical(), world);
  const { w, h } = canvasFor(physical(), near);
  return { width: w, height: h, zoom: near / density() };
}

export class Lens {
  private readonly camera: Camera;
  private scales: Scales;
  private canvas: Size;
  /** Distancia elegida: una de las nítidas. */
  private level: number;

  /** `outside`: píxeles dibujados por debajo del escenario. */
  constructor(private readonly scene: Phaser.Scene, private readonly world: Size, outside: number, private readonly onFar: (far: boolean) => void) {
    this.scales = scalesFor(physical(), world);
    this.level = this.scales.near;
    this.canvas = canvasFor(physical(), this.level);
    this.camera = new Camera(world, outside, physical(), this.scales.near, () => calm.matches);
  }

  /** ¿Se está viendo la casa lo más lejos posible? */
  get far(): boolean {
    return this.level === this.scales.far;
  }

  set far(far: boolean) {
    if (far !== this.far) this.choose(far ? this.scales.far : this.scales.near);
  }

  private choose(level: number): void {
    this.level = level;
    this.camera.zoomTo(level);
    this.onFar(this.far);
  }

  /** Los dedos acercan, alejan y mueven la vista a la vez. */
  pinch({ factor, at, by }: Pinch): void {
    this.drag(by);
    this.camera.zoomAround(within(this.camera.scale * factor, this.scales), { x: at.x * density(), y: at.y * density() });
  }

  /** Al soltar, se ajusta a una distancia nítida. */
  pinchEnd(): void {
    this.choose(settled(this.camera.scale, this.scales));
  }

  /** Píxeles de la página que mide un píxel del escenario. */
  get zoom(): number {
    return this.camera.scale / density();
  }

  resize(): void {
    this.scales = scalesFor(physical(), this.world);
    this.level = settled(this.level, this.scales);
    this.camera.resize(physical(), this.level);
    this.onFar(this.far);
    this.apply();
  }

  /** `by`, en píxeles de la página. */
  drag(by: Point): void {
    this.camera.drag({ x: by.x * density(), y: by.y * density() });
  }

  fling(velocity: Point): void {
    this.camera.fling({ x: velocity.x * density(), y: velocity.y * density() });
  }

  /** Vuelve a quien toca. Si se estaba lejos, se acerca; si no, respeta la distancia elegida. */
  comeBack(): void {
    this.choose(this.far ? this.scales.near : this.level);
    this.camera.follow();
  }

  /** `shot.covered`, en píxeles de la página. */
  update(seconds: number, shot: Shot): void {
    this.camera.update(seconds, { ...shot, covered: shot.covered * density() });
    this.apply();
  }

  /** Punto del escenario bajo un punto de la página. */
  worldAt(p: Point): Point {
    const { corner } = this.camera;
    return { x: corner.x + p.x / this.zoom, y: corner.y + p.y / this.zoom };
  }

  screenOf(p: Point): Point {
    const { corner } = this.camera;
    return { x: (p.x - corner.x) * this.zoom, y: (p.y - corner.y) * this.zoom };
  }

  private apply(): void {
    const { scale } = this.scene;
    const { w, h } = canvasFor(physical(), this.camera.scale);
    if (scale.zoom !== this.zoom) scale.setZoom(this.zoom);
    if (w !== this.canvas.w || h !== this.canvas.h) scale.resize(w, h);
    this.canvas = { w, h };
    const { corner } = this.camera;
    this.scene.cameras.main.setScroll(corner.x, corner.y);
  }
}
