/** Respuesta de un dibujo al tocarlo: un saltito o, si está pegado a la pared o al suelo, un respingo. Todos se apoyan en su base. */
import type * as Phaser from 'phaser';
import { calm } from '../motion.ts';

/** Lo bajo se despega del suelo; lo alto solo se estira, que pesa más. */
const LIGHT = 48;
const LIFT = 5;
/** Lo que crece lo que no puede saltar. */
const SWELL = { small: 1.16, tall: 1.05 };

type Step = { scaleX: number; scaleY: number; lift?: number; duration: number; ease: string };

/** Se aplasta un poco contra el suelo, se estira y vuelve a su sitio. */
export function hop(scene: Phaser.Scene, image: Phaser.GameObjects.Image): void {
  play(scene, image, [
    { scaleX: 1.05, scaleY: 0.91, duration: 80, ease: 'Sine.Out' },
    { scaleX: 0.97, scaleY: 1.07, lift: image.height <= LIGHT ? LIFT : 0, duration: 130, ease: 'Sine.Out' },
    { scaleX: 1.02, scaleY: 0.98, duration: 110, ease: 'Sine.In' },
    { scaleX: 1, scaleY: 1, duration: 90, ease: 'Sine.Out' },
  ]);
}

/** Crece y vuelve. Nunca mengua: debajo puede estar su copia pintada en el fondo. */
export function swell(scene: Phaser.Scene, image: Phaser.GameObjects.Image, onEnd?: () => void): void {
  const size = image.height <= LIGHT ? SWELL.small : SWELL.tall;
  play(scene, image, [
    { scaleX: size, scaleY: size, duration: 110, ease: 'Sine.Out' },
    { scaleX: 1, scaleY: 1, duration: 200, ease: 'Sine.InOut' },
  ], onEnd);
}

/** Se levanta moviendo su punto de apoyo y no su posición: mientras salta puede seguir andando. */
function play(scene: Phaser.Scene, image: Phaser.GameObjects.Image, steps: Step[], onEnd?: () => void): void {
  if (calm.matches) return onEnd?.();
  rest(scene, image);
  scene.tweens.chain({
    targets: image,
    tweens: steps.map(({ lift = 0, ...step }) => ({ ...step, originY: 1 + lift / image.height, onUpdate: () => image.updateDisplayOrigin() })),
    onComplete: () => onEnd?.(),
  });
}

/** Lo deja quieto y con su tamaño. */
export function rest(scene: Phaser.Scene, image: Phaser.GameObjects.Image): void {
  scene.tweens.killTweensOf(image);
  image.setScale(1).setOrigin(0.5, 1);
}
