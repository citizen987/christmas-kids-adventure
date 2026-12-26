/** Hace vibrar el móvil. No sabe quién lo pide ni cómo es cada vibración: eso está en `data/vibraciones.yaml`. */
import { soften } from '../logic/haptics/pattern.ts';
import { Turn } from '../logic/haptics/turn.ts';
import type { HapticData, Moment } from '../logic/haptics/types.ts';
import type { Level } from '../logic/sound/types.ts';
import type { Motor } from './motor.ts';

const REMEMBERED = 20;

export class HapticPlayer {
  level: Level = 'normal';
  /** Lo último que ha vibrado de verdad, para las pruebas. */
  readonly recent: Moment[] = [];
  private readonly turn = new Turn();

  constructor(private readonly data: HapticData, private readonly motor: Motor) {}

  /** ¿Puede vibrar este móvil? */
  get available(): boolean {
    return this.motor.available;
  }

  play(moment: Moment): void {
    const name = this.data.moments[moment];
    if (!name || !this.available || this.level === 'no') return;
    const { importance, pulses } = this.data.patterns[name];
    const pattern = { importance, pulses: soften(pulses, this.level) };
    if (!this.turn.take(pattern, performance.now()) || !this.motor.run(pattern.pulses)) return;
    this.recent.push(moment);
    if (this.recent.length > REMEMBERED) this.recent.shift();
  }

  stop(): void {
    if (this.available) this.motor.stop();
  }
}
