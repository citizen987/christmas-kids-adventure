/** Nieve que cae al aire libre. Los copos se reparten por lo que se ve en pantalla y nunca entran en la casa. */
import type * as Phaser from 'phaser';
import type { World } from '../logic/world/world.ts';
import { calm } from './ambient.ts';
import type { Lighting } from './lighting.ts';

/** Un copo por cada tantos píxeles de escenario a la vista. */
const AREA = 1000;
const MAX = 120;
const LIFE = 4;
/** Lo que tarda en aparecer y en posarse. */
const FADE = 0.6;
/** Los grandes parecen más cercanos y caen más deprisa. */
const SPEED = { 1: 12, 2: 17, 3: 23 };
const SIZES = [1, 2, 1, 2, 3, 1, 2] as const;

interface Flake { image: Phaser.GameObjects.Image; size: 1 | 2 | 3; x: number; y: number; age: number; sway: number }

export class Snow {
  private readonly flakes: Flake[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly world: World, private readonly lighting: Lighting) {}

  update(seconds: number, view: Phaser.Geom.Rectangle): void {
    const wanted = calm.matches ? 0 : Math.min(MAX, Math.round((view.width * view.height) / AREA));
    while (this.flakes.length > wanted) this.flakes.pop()!.image.destroy();
    while (this.flakes.length < wanted) this.flakes.push(this.create(this.flakes.length));
    for (const flake of this.flakes) {
      flake.age += seconds;
      flake.y += SPEED[flake.size] * seconds;
      const inView = flake.x > view.x - 8 && flake.x < view.right + 8 && flake.y > view.y - 60 && flake.y < view.bottom + 8;
      if (flake.age > LIFE || !inView) this.restart(flake, view);
      const { image, age, x, y, sway } = flake;
      const drift = Math.sin(age * 1.6 + sway) * 4;
      image.setPosition(x + drift, y).setAlpha(Math.max(0, Math.min(1, age / FADE, (LIFE - age) / FADE)));
    }
  }

  private create(index: number): Flake {
    const size = SIZES[index % SIZES.length];
    const image = this.scene.add.image(0, 0, 'atlas', `efecto/copo_${size}`).setOrigin(0).setDepth(9000).setVisible(false);
    // Repartidos en el tiempo, para que no caigan todos a la vez.
    return { image, size, x: -100, y: -100, age: 0, sway: index };
  }

  /** Vuelve a empezar en otro sitio desde el que pueda caer sin pasar por encima de la casa. */
  private restart(flake: Flake, view: Phaser.Geom.Rectangle): void {
    const fall = SPEED[flake.size] * LIFE;
    flake.age = Math.random() * LIFE * (flake.x < -50 ? 1 : 0.2);
    for (let tries = 0; tries < 4; tries++) {
      const x = view.x + Math.random() * view.width;
      const y = view.y - fall / 2 + Math.random() * (view.height + fall / 2);
      const clear = [0, 0.25, 0.5, 0.75, 1].every((t) => this.world.isOpen({ x: x - 5, y: y + fall * t }) && this.world.isOpen({ x: x + 8, y: y + fall * t }));
      if (!clear) continue;
      Object.assign(flake, { x, y });
      this.lighting.add(flake.image, { x, y });
      flake.image.setVisible(true);
      return;
    }
    // Aquí no hay cielo a la vista: se prueba otra vez más tarde.
    flake.x = view.x;
    flake.y = view.y;
    flake.image.setVisible(false);
  }
}
