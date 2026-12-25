/** Saltito de un mueble al tocarlo: se aplasta un poco contra el suelo, se estira y vuelve a su sitio. */
import type * as Phaser from 'phaser';
import { calm } from '../motion.ts';

/** Los muebles bajos se despegan del suelo; los altos solo se estiran, que pesan más. */
const LIGHT = 48;

export function hop(scene: Phaser.Scene, image: Phaser.GameObjects.Image, floor: number): void {
  if (calm.matches) return;
  rest(scene, image);
  image.setY(floor);
  const lift = image.height <= LIGHT ? 5 : 0;
  scene.tweens.chain({
    targets: image,
    tweens: [
      { scaleX: 1.05, scaleY: 0.91, duration: 80, ease: 'Sine.Out' },
      { scaleX: 0.97, scaleY: 1.07, y: floor - lift, duration: 130, ease: 'Sine.Out' },
      { scaleX: 1.02, scaleY: 0.98, y: floor, duration: 110, ease: 'Sine.In' },
      { scaleX: 1, scaleY: 1, duration: 90, ease: 'Sine.Out' },
    ],
  });
}

/** Lo deja quieto y con su tamaño. */
export function rest(scene: Phaser.Scene, image: Phaser.GameObjects.Image): void {
  scene.tweens.killTweensOf(image);
  image.setScale(1);
}
