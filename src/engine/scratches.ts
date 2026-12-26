/** Las rayas que deja quien patina: un arco por impulso y dos líneas al dejarse llevar. Se borran enseguida. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { calm } from '../motion.ts';
import type { Skate } from './skate.ts';

const LIFE = 1.3;
/** En el suelo, por debajo de todos y del círculo que marca adónde se va. */
const DEPTH = -0.5;
const LIGHT = 0xffffff;
const SHADE = 0x4f8fc0;
/** Lo que se separan los pies del centro, y lo que se abre el arco de cada impulso. */
const APART = 2.5;
const ARC = 4;

interface Dot { x: number; y: number; age: number }

export class Scratches {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private dots: Dot[] = [];
  private last?: Point;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(DEPTH);
  }

  /** Alguien va por `at`. */
  follow(skate: Skate, at: Point): void {
    const { last } = this;
    this.last = skate.moving && !calm.matches ? { ...at } : undefined;
    if (!last || !this.last) return;
    const [dx, dy] = [at.x - last.x, at.y - last.y];
    const gap = Math.hypot(dx, dy);
    if (gap === 0) return;
    // El pie que apoya es el contrario al que empuja.
    const feet = skate.pushing ? [-skate.side * (APART + ARC * (skate.part - 0.5))] : [-APART, APART];
    for (let i = 1; i <= Math.ceil(gap); i++) {
      const t = i / Math.ceil(gap);
      for (const foot of feet) this.dot(last.x + dx * t - (dy / gap) * foot, last.y + dy * t + (dx / gap) * foot * 0.6);
    }
  }

  private dot(x: number, y: number): void {
    const [px, py] = [Math.round(x), Math.round(y)];
    const old = this.dots.find((d) => d.x === px && d.y === py);
    if (old) old.age = 0;
    else this.dots.push({ x: px, y: py, age: 0 });
  }

  update(seconds: number): void {
    if (!this.dots.length) return;
    this.dots = this.dots.filter((d) => (d.age += seconds) < LIFE);
    this.graphics.clear();
    // Primero todas las sombras: si no, taparían la raya de al lado.
    for (const [color, below, strength] of [[SHADE, 1, 0.5], [LIGHT, 0, 0.9]] as const) {
      for (const { x, y, age } of this.dots) this.graphics.fillStyle(color, strength * (1 - age / LIFE)).fillRect(x, y + below, 1, 1);
    }
  }
}
