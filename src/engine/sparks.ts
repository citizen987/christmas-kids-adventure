/** Estrellas que señalan lo que se puede tocar. Salen como una ola desde el dedo. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import type { Point } from '../logic/types.ts';
import { calm } from '../motion.ts';

/** Píxeles de la página que avanza la ola por segundo. */
const WAVE = 1000;
/** Lo que dura cada estrella, y lo que tarda en abrirse y en cerrarse. */
const LASTS = 2.6;
const OPENS = 0.16;
const TWINKLE = 0.35;

/** Lo que mide en la página la estrella más grande, como poco. De lejos se agranda para que se vea. */
const SEEN = 24;

interface Spark { image: Phaser.GameObjects.Image; where: () => Point; age: number }

export class Sparks {
  private sparks: Spark[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  get count(): number {
    return this.sparks.length;
  }

  /** Cada estrella sigue a su sitio, por si se mueve. `zoom`: píxeles de la página por píxel del escenario. */
  show(places: (() => Point)[], from: Point, zoom: number): void {
    this.clear();
    const scale = Math.ceil(SEEN / (frames['efecto/destello_3'].frame.w * zoom));
    this.sparks = places.map((where) => ({
      where,
      image: this.scene.add.image(0, 0, 'atlas', 'efecto/destello_1').setDepth(10_001).setScale(scale).setVisible(false),
      age: calm.matches ? 0 : (-Math.hypot(where().x - from.x, where().y - from.y) * zoom) / WAVE,
    }));
  }

  clear(): void {
    for (const { image } of this.sparks) image.destroy();
    this.sparks = [];
  }

  update(seconds: number): void {
    this.sparks = this.sparks.filter((spark) => {
      spark.age += seconds;
      const { image, where, age } = spark;
      if (age >= LASTS) { image.destroy(); return false; }
      const { x, y } = where();
      image.setPosition(Math.round(x), Math.round(y)).setVisible(age >= 0).setFrame(`efecto/destello_${sizeAt(age)}`);
      return true;
    });
  }
}

function sizeAt(age: number): 1 | 2 | 3 {
  if (calm.matches) return 3;
  const edge = Math.min(age, LASTS - age);
  if (edge < OPENS / 2) return 1;
  if (edge < OPENS) return 2;
  return Math.floor(age / TWINKLE) % 2 ? 2 : 3;
}
