/** Lo que se mueve solo: fuego, velas, vapor, espuma, luces y péndulo. Sigue en marcha durante las conversaciones. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import type { FurnitureDef } from '../logic/types.ts';
import { calm } from '../motion.ts';

/** Cuántos dibujos tiene una tira. Las hace `assets/scripts/muebles/animado.mjs`. */
export function framesOf(strip: string): number {
  let count = 0;
  while (`${strip}/${count}` in frames) count++;
  return count;
}

/** Fuerza de la luz del fuego en cada dibujo. Cambia poco: alumbra, no parpadea. */
const GLOW = [0.86, 0.9, 0.95, 1, 0.96, 0.9, 0.85, 0.83];

interface Moving { image: Phaser.GameObjects.Image; glow?: Phaser.GameObjects.Image; id: string; fps: number; count: number; offset: number; frame: number }

export class Ambient {
  private things: Moving[] = [];

  /** `image` se mueve como diga `def`. `id` es el nombre de su dibujo. */
  add(image: Phaser.GameObjects.Image, id: string, { fps }: FurnitureDef, glow?: Phaser.GameObjects.Image): void {
    this.things = this.things.filter((t) => t.image.active);
    // Dos chimeneas no arden a la vez igual.
    const count = framesOf(`animacion/${id}`);
    if (fps) this.things.push({ image, glow, id, fps, count, offset: image.x % count, frame: 0 });
  }

  /** Solo trabaja con lo que se ve en pantalla. Con menos movimiento, todo se queda en su primer dibujo. */
  animate(time: number, view: Phaser.Geom.Rectangle): void {
    for (const thing of this.things) {
      const { image, glow, id, fps, count, offset } = thing;
      if (!image.active || image.x + image.width < view.x || image.x - image.width > view.right || image.y < view.y || image.y - image.height > view.bottom) continue;
      const frame = calm.matches ? 0 : Math.floor(time * fps + offset) % count;
      // La luz se atenúa con lo que alumbra, si está a medio ver.
      glow?.setAlpha((calm.matches ? 1 : GLOW[frame % GLOW.length]) * image.alpha);
      if (frame === thing.frame) continue;
      thing.frame = frame;
      image.setFrame(`animacion/${id}/${frame}`);
    }
  }

  /** Dibujo en el que está lo que se mueve de un tipo. Para las pruebas. */
  frameOf(id: string): number | undefined {
    return this.things.find((t) => t.id === id && t.image.active)?.frame;
  }
}
