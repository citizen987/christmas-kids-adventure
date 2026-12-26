/** Resplandor suave alrededor de lo que se ha tocado. Es el mismo para todo: sigue la silueta por fuera y nunca pinta encima. */
import type * as Phaser from 'phaser';
import { calm } from '../motion.ts';
import type { Silhouettes } from './silhouette.ts';

const COLOR = [255, 214, 120] as const;
/** Opacidad a uno, dos… píxeles de la silueta. */
const HALO = [0.7, 0.42, 0.22, 0.1];
const MARGIN = HALO.length;
const FADE_SECONDS = 0.25;
/** Respira despacio: cuánto baja y cuántos segundos dura cada vez. */
const BREATH = { depth: 0.3, seconds: 1.8 };

/** Fuerza de la luz en cada momento. La comparte el círculo del suelo. */
export const breathing = (time: number): number => (calm.matches ? 1 : 1 - BREATH.depth * (0.5 - 0.5 * Math.cos((time / BREATH.seconds) * Math.PI * 2)));

/** Un dibujo apoyado en el centro de su base, tal como está ahora en pantalla. */
export type Lit = Pick<Phaser.GameObjects.Image, 'x' | 'y' | 'depth' | 'originY' | 'scaleX' | 'scaleY' | 'flipX'> & { name: string };

export class Glow {
  private readonly image: Phaser.GameObjects.Image;
  private level = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly silhouettes: Silhouettes) {
    this.image = scene.add.image(0, 0, 'atlas', 'efecto/chispa_1').setVisible(false);
  }

  /** Rodea a `lit`. Sin él, se apaga poco a poco donde estaba. `strength`: de 0 a 1. */
  update(seconds: number, time: number, lit: Lit | undefined, strength = 1): void {
    const { image } = this;
    if (lit) {
      const { h } = this.silhouettes.of(lit.name);
      image.setTexture(this.texture(lit.name)).setOrigin(0.5, (h * lit.originY + MARGIN) / (h + MARGIN * 2))
        .setPosition(lit.x, lit.y).setScale(lit.scaleX, lit.scaleY).setFlipX(lit.flipX).setDepth(lit.depth);
    }
    this.level = Math.min(1, Math.max(0, this.level + ((lit ? 1 : -1) * seconds) / FADE_SECONDS));
    const breath = breathing(time);
    image.setAlpha(this.level * breath * strength).setVisible(this.level > 0);
  }

  destroy(): void {
    this.image.destroy();
  }

  /** El de cada dibujo se calcula la primera vez que hace falta. */
  private texture(name: string): string {
    const key = `resplandor/${name}`;
    if (this.scene.textures.exists(key)) return key;
    const { w, h, painted } = this.silhouettes.of(name);
    const canvas = this.scene.textures.createCanvas(key, w + MARGIN * 2, h + MARGIN * 2)!;
    const picture = canvas.context.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      const [px, py] = [x - MARGIN, y - MARGIN];
      if (painted(px, py)) continue;
      const gap = this.gap(painted, px, py);
      if (gap <= MARGIN) picture.data.set([...COLOR, Math.round(255 * HALO[gap - 1])], (y * canvas.width + x) * 4);
    }
    canvas.context.putImageData(picture, 0, 0);
    canvas.refresh();
    return key;
  }

  /** Píxeles hasta la silueta, redondeados. */
  private gap(painted: (x: number, y: number) => boolean, x: number, y: number): number {
    let best = Infinity;
    for (let j = -MARGIN; j <= MARGIN; j++) for (let i = -MARGIN; i <= MARGIN; i++) {
      const gap = Math.hypot(i, j);
      if (gap < best && painted(x + i, y + j)) best = gap;
    }
    return Math.round(best);
  }
}

/** Lo que hace falta de un dibujo en pantalla para ponerle el resplandor justo detrás. */
export const lightOf = ({ x, y, originY, scaleX, scaleY, flipX, frame, depth }: Phaser.GameObjects.Image): Lit =>
  ({ x, y, originY, scaleX, scaleY, flipX, name: frame.name, depth: depth - 0.05 });
