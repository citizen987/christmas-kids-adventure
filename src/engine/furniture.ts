/** Muebles en pantalla. Brillan los que tienen algo nuevo que decir, y se sabe cuál hay bajo el dedo. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import type { Session, Target } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import type { Lighting } from './lighting.ts';

export class FurnitureSprites {
  private readonly shines = new Map<number, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly session: Session,
    private readonly using: () => string | undefined,
    lighting: Lighting,
  ) {
    const { map, furnitureDefs } = session.world;
    for (const f of map.furniture) {
      // Lo plano (alfombras, cuadros) ya va pintado en el fondo; el resto se ordena por su base.
      const { flat, h } = furnitureDefs[f.type];
      if (flat === 'suelo' || flat === 'pared') continue;
      const image = scene.add.image(f.x, f.y, 'atlas', `mueble/${f.type}`).setOrigin(0.5, 1).setDepth(f.y - h / 2);
      // Los marcos de las puertas nunca se atenúan: señalan las salidas.
      if (flat !== 'dintel') lighting.add(image, { x: f.x, y: f.y - 1 });
    }
    this.refresh();
  }

  /** Vuelve a mirar cuáles brillan. Basta con hacerlo cuando pasa algo. */
  refresh(): void {
    this.session.world.map.furniture.forEach((f, index) => {
      const isNew = this.session.furnitureReaction(index) === 'new';
      const shine = this.shines.get(index);
      if (isNew && !shine) {
        const { w, h } = frames[`mueble/${f.type}`].frame;
        this.shines.set(index, this.scene.add.image(f.x + w / 2 - 5, f.y - h + 7, 'atlas', 'efecto/brillo').setDepth(f.y + 1));
      } else if (!isNew && shine) {
        shine.destroy();
        this.shines.delete(index);
      }
    });
  }

  animate(time: number): void {
    for (const shine of this.shines.values()) shine.setVisible(time % 1.2 < 0.6);
  }

  /** El mueble que se ve en ese punto, si responde. `min` es media zona táctil mínima. */
  at(x: number, y: number, min: number): Target | undefined {
    const using = this.using();
    let best: number | undefined;
    const { furniture } = this.session.world.map;
    furniture.forEach((f, index) => {
      const { w, h } = frames[`mueble/${f.type}`].frame;
      if (Math.abs(x - f.x) > Math.max(w / 2, min) || Math.abs(y - (f.y - h / 2)) > Math.max(h / 2, min)) return;
      if (!this.session.furnitureReaction(index, using)) return;
      if (best === undefined || f.y > furniture[best].y) best = index;
    });
    return best === undefined ? undefined : { kind: 'furniture', index: best, using };
  }

  touchable(type: string): Point[] {
    return this.session.world.map.furniture
      .filter((f, index) => f.type === type && this.session.furnitureReaction(index, this.using()))
      .map((f) => ({ x: f.x, y: f.y - frames[`mueble/${type}`].frame.h / 2 }));
  }
}
