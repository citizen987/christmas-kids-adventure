/** Corona de luces en el suelo al que se va: se abre con una onda, parpadea mientras se anda y, al llegar, suelta chispas y se cierra. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import { calm } from '../motion.ts';

/** Segundos de cada dibujo al abrirse y al cerrarse. */
const STEP = 0.06;
const OPENING = 2 * STEP;
/** Lo que dura encendida cada mitad de las luces. */
const BLINK = 0.4;
/** Aunque se llegue enseguida, se ve al menos esto. */
const LEAST = 0.35;
const WAVE = { seconds: 0.32, frames: 4 };
const SPARKS = { seconds: 0.4, out: 15, up: 9, count: 4 };
/** En el suelo, por debajo de todos. */
const DEPTH = 0;

export class Mark {
  private readonly wreath: Phaser.GameObjects.Image;
  private readonly wave: Phaser.GameObjects.Image;
  private sparks: Phaser.GameObjects.Image[] = [];
  private age = 0;
  private arrived = false;
  /** Segundos que lleva cerrándose. */
  private closed?: number;

  constructor(private readonly scene: Phaser.Scene, readonly at: Point) {
    const add = (name: string) => scene.add.image(at.x, at.y, 'atlas', `efecto/${name}`).setDepth(DEPTH);
    this.wave = add('onda_1').setVisible(!calm.matches);
    this.wreath = add(calm.matches ? 'marca_3' : 'marca_1');
  }

  get closing(): boolean {
    return this.arrived || this.closed !== undefined;
  }

  /** Se ha llegado: chispas. */
  arrive(): void {
    if (!this.closing) this.arrived = true;
  }

  /** Se va a otra parte: se cierra sin más. */
  close(): void {
    this.closed ??= 0;
  }

  /** Devuelve si queda algo por ver. */
  update(seconds: number): boolean {
    this.age += seconds;
    if (this.arrived && this.closed === undefined && this.age >= LEAST) {
      this.close();
      if (!calm.matches) this.burst();
    } else if (this.closed !== undefined) this.closed += seconds;
    const over = this.closed !== undefined && this.closed >= (this.sparks.length ? SPARKS.seconds : OPENING);
    if (over) this.destroy();
    else this.draw();
    return !over;
  }

  private draw(): void {
    const { age, closed, wave, wreath } = this;
    const open = calm.matches ? 2 : Math.floor((closed === undefined ? age : OPENING - closed) / STEP);
    wreath.setVisible(open >= 0 && !(calm.matches && closed !== undefined));
    if (open >= 0) wreath.setFrame(`efecto/marca_${open < 2 ? open + 1 : calm.matches ? 3 : 3 + (Math.floor(age / BLINK) % 2)}`);
    const t = age / WAVE.seconds;
    if (t >= 1) wave.setVisible(false);
    else wave.setFrame(`efecto/onda_${Math.floor(t * WAVE.frames) + 1}`).setAlpha(1 - t * 0.7);
    this.sparks.forEach((spark, i) => {
      const way = (closed ?? 0) / SPARKS.seconds;
      // Salen deprisa y frenan.
      const gone = 1 - (1 - way) ** 2;
      const turn = Math.PI * (1.1 + (0.8 * i) / (SPARKS.count - 1));
      spark.setPosition(Math.round(this.at.x + Math.cos(turn) * (8 + SPARKS.out * gone)), Math.round(this.at.y + Math.sin(turn) * (3 + SPARKS.up * gone)))
        .setAlpha(Math.min(1, 2 * (1 - way)));
    });
  }

  private burst(): void {
    // Por delante de quien acaba de llegar.
    this.sparks = Array.from({ length: SPARKS.count }, () => this.scene.add.image(this.at.x, this.at.y, 'atlas', 'efecto/destello_1').setDepth(this.at.y + 1));
  }

  private destroy(): void {
    for (const image of [this.wreath, this.wave, ...this.sparks]) image.destroy();
  }
}
