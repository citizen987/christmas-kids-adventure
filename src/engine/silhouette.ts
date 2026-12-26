/** La silueta de un dibujo del atlas. Se lee una sola vez: preguntar píxel a píxel es lento. */
import type * as Phaser from 'phaser';
import type { Art } from '../logic/world/cover.ts';

export class Silhouettes {
  private readonly arts = new Map<string, Art>();

  constructor(private readonly scene: Phaser.Scene) {}

  of(name: string): Art {
    let art = this.arts.get(name);
    if (!art) this.arts.set(name, art = this.read(name));
    return art;
  }

  private read(name: string): Art {
    const { source, cutX, cutY, cutWidth: w, cutHeight: h } = this.scene.textures.getFrame('atlas', name)!;
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: w, height: h });
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(source.image as CanvasImageSource, cutX, cutY, w, h, 0, 0, w, h);
    const { data } = context.getImageData(0, 0, w, h);
    return { w, h, painted: (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0 };
  }
}
