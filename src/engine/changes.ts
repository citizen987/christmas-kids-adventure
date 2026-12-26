/** Lo que un mueble enseña una sola vez al cambiar de dibujo: la bañera que se vacía. Se para en la pausa, y con menos movimiento no sale. */
import type * as Phaser from 'phaser';
import { sounds } from '../audio/sounds.ts';
import type { FurnitureDef } from '../logic/types.ts';
import { calm } from '../motion.ts';
import { framesOf } from './ambient.ts';

/** Segundos en los que un toque no se lo salta: suele ser el último de pasar el diálogo, repetido. */
const HOLD = 0.8;

interface Change { image: Phaser.GameObjects.Image; strip: string; end: string; fps: number; count: number; age: number }

export class Changes {
  private running: Change[] = [];

  /** `image` pasa la tira de `id` y acaba en `end`. */
  play(image: Phaser.GameObjects.Image, id: string, end: string, { arrives }: FurnitureDef): void {
    if (!arrives || calm.matches) return;
    const strip = `cambio/${id}`;
    this.running.push({ image, strip, end, fps: arrives.fps, count: framesOf(strip), age: 0 });
    image.setFrame(`${strip}/0`);
    if (arrives.sound) sounds.playWorld(arrives.sound);
  }

  get active(): boolean {
    return this.running.length > 0;
  }

  /** ¿Acaba de empezar? */
  get fresh(): boolean {
    return this.running.some(({ age }) => age < HOLD);
  }

  update(seconds: number): void {
    this.running = this.running.filter((change) => {
      const { image, strip, end, fps, count } = change;
      if (!image.active) return false;
      change.age += seconds;
      const frame = Math.floor(change.age * fps);
      image.setFrame(frame < count ? `${strip}/${frame}` : end);
      return frame < count;
    });
  }

  /** Todo, a su último dibujo. */
  finish(): void {
    this.update(Infinity);
  }
}
