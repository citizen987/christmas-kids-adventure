/** Lo que se mueve solo: fuego, velas, vapor, luces y péndulo. Sigue en marcha durante las conversaciones. */
import type * as Phaser from 'phaser';
import type { FurnitureDef } from '../logic/types.ts';
import { calm } from '../motion.ts';

/** Dibujos de cada tira. Los hace `assets/scripts/muebles/animado.mjs`. */
const FRAMES = 8;
/** Fuerza de la luz del fuego en cada dibujo. Cambia poco: alumbra, no parpadea. */
const GLOW = [0.86, 0.9, 0.95, 1, 0.96, 0.9, 0.85, 0.83];

interface Moving { image: Phaser.GameObjects.Image; glow?: Phaser.GameObjects.Image; id: string; fps: number; offset: number; frame: number }

export class Ambient {
  private things: Moving[] = [];

  /** `image` se mueve como diga `def`. `id` es el nombre de su dibujo. */
  add(image: Phaser.GameObjects.Image, id: string, { fps }: FurnitureDef, glow?: Phaser.GameObjects.Image): void {
    this.things = this.things.filter((t) => t.image.active);
    // Dos chimeneas no arden a la vez igual.
    if (fps) this.things.push({ image, glow, id, fps, offset: image.x % FRAMES, frame: 0 });
  }

  /** Solo trabaja con lo que se ve en pantalla. Con menos movimiento, todo se queda en su primer dibujo. */
  animate(time: number, view: Phaser.Geom.Rectangle): void {
    for (const thing of this.things) {
      const { image, glow, id, fps, offset } = thing;
      if (!image.active || image.x + image.width < view.x || image.x - image.width > view.right || image.y < view.y || image.y - image.height > view.bottom) continue;
      const frame = calm.matches ? 0 : Math.floor(time * fps + offset) % FRAMES;
      // La luz se atenúa con lo que alumbra, si está a medio ver.
      glow?.setAlpha((calm.matches ? 1 : GLOW[frame]) * image.alpha);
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
