/** La valla en pantalla: cada pieza se ordena por su base, igual que muebles y personajes. */
import type * as Phaser from 'phaser';
import type { World } from '../logic/world/world.ts';
import { fencePieces } from '../logic/world/fence.ts';
import type { Lighting } from './lighting.ts';

export function drawFence(scene: Phaser.Scene, world: World, lighting: Lighting): void {
  for (const { art, x, y, w } of fencePieces(world.map, world.furnitureDefs)) {
    const image = scene.add.image(x, y, 'atlas', `valla/${art}`);
    if (art === 'tramo') image.setX(x - w / 2).setOrigin(0, 1).setCrop(0, 0, w, image.height).setDepth(y);
    // Los pilares, por delante de los tramos y del portón que sujetan.
    else image.setOrigin(0.5, 1).setDepth(y + 0.1);
    lighting.add(image, { x, y: y - 1 });
  }
}
