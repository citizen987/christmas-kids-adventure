/** Une la cámara del juego con Phaser: tamaño del lienzo, lo que se ve y de qué punto es cada píxel. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { Camera, type Size } from '../logic/view/camera.ts';
import { scalesFor, type Scales } from '../logic/view/scales.ts';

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
  private isFar = false;

  constructor(private readonly scene: Phaser.Scene, private readonly world: Size, private readonly onFar: (far: boolean) => void) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.scales = scalesFor(physical(), world);
    this.canvas = canvasFor(physical(), this.scales.near);
    this.camera = new Camera(world, physical(), this.scales.near, () => calm.matches);
  }

  /** ¿Se está viendo la casa desde lejos? */
  get far(): boolean {
    return this.isFar;
  }

  set far(far: boolean) {
    if (far === this.isFar) return;
    this.isFar = far;
    this.camera.zoomTo(far ? this.scales.far : this.scales.near);
    this.onFar(far);
  }

  /** Píxeles de la página que mide un píxel del escenario. */
  get zoom(): number {
    return this.camera.scale / density();
  }

  resize(): void {
    this.scales = scalesFor(physical(), this.world);
    this.camera.resize(physical(), this.isFar ? this.scales.far : this.scales.near);
    this.apply();
  }

  /** `by`, en píxeles de la página. */
  drag(by: Point): void {
    this.camera.drag({ x: by.x * density(), y: by.y * density() });
  }

  fling(velocity: Point): void {
    this.camera.fling({ x: velocity.x * density(), y: velocity.y * density() });
  }

  /** Vuelve a `focus`, de cerca. */
  comeBack(focus: Point): void {
    this.far = false;
    this.camera.follow(focus);
  }

  update(seconds: number, focus: Point): void {
    this.camera.update(seconds, focus);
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
