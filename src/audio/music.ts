/**
 * Toca la música de fondo: va dejando preparadas las notas del próximo segundo.
 * Así no hay que calcular la pieza entera ni guardarla en memoria.
 */
import { render } from '../logic/sound/synth.ts';
import type { Level, Note, SoundData, Tune, TuneId } from '../logic/sound/types.ts';
import type { Device } from './device.ts';
import { GAIN } from './levels.ts';

const RATE = 22050;
const EVERY_MS = 200;
/** Con cuánto adelanto se preparan. Aguanta los tirones del juego al cargar. */
const AHEAD = 1.2;
const LEAD = 0.3;
const FADE_SECONDS = 0.5;
/** Lo que tarda en irse una pieza, en milésimas. */
const GONE_MS = 3000;

interface Playing { id: TuneId; gain: GainNode; /** Cuándo empezó esta vuelta. */ start: number; next: number }

export class Music {
  private wanted: TuneId | null = null;
  private chosen: Level = 'normal';
  private closeness = 1;
  /** Segundos que espera la próxima pieza antes de empezar. */
  private delay = LEAD;
  private now: Playing | null = null;
  private timer = 0;
  private readonly notes = new Map<string, AudioBuffer>();

  constructor(private readonly tunes: Record<TuneId, Tune>, private readonly data: SoundData, private readonly device: Device) {}

  /** La pieza que suena de verdad, para las pruebas. */
  get playing(): TuneId | null {
    return this.device.context?.state === 'running' ? this.now?.id ?? null : null;
  }

  set level(level: Level) {
    this.chosen = level;
    this.refresh();
  }

  /** Cambia de pieza. Si ya suena esa, sigue. `delay`: segundos de silencio antes. */
  play(id: TuneId, delay = LEAD): void {
    this.wanted = id;
    this.delay = delay;
    this.closeness = 1;
    this.refresh();
  }

  /** De 0 a 1: se aparta cuando alguien habla o al salir de casa. */
  soften(closeness: number): void {
    if (closeness === this.closeness) return;
    this.closeness = closeness;
    this.adjust();
  }

  /** Con cada toque: es lo único que puede abrir o despertar el audio. */
  wake(): void {
    if (!this.wanted || this.chosen === 'no' || document.hidden) return;
    const context = this.device.open();
    if (context && context.state !== 'running') context.resume().then(() => this.refresh(), () => {});
    else this.refresh();
  }

  private refresh(): void {
    const { context } = this.device;
    const id = this.chosen === 'no' ? null : this.wanted;
    if (this.now && this.now.id !== id) this.leave();
    if (id && !this.now && context?.state === 'running') {
      const gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      this.now = { id, gain, start: context.currentTime + this.delay, next: 0 };
      this.delay = LEAD;
      this.timer = window.setInterval(() => this.prepare(), EVERY_MS);
      this.prepare();
    }
    this.adjust();
  }

  private leave(): void {
    const { gain } = this.now!;
    clearInterval(this.timer);
    gain.gain.setTargetAtTime(0, this.device.context!.currentTime, FADE_SECONDS);
    setTimeout(() => gain.disconnect(), GONE_MS);
    this.now = null;
  }

  private adjust(): void {
    const { now, device: { context } } = this;
    if (now && context) now.gain.gain.setTargetAtTime(GAIN[this.chosen] * this.closeness, context.currentTime, FADE_SECONDS);
  }

  private prepare(): void {
    const { now, device: { context } } = this;
    if (!now || context?.state !== 'running') return;
    const { notes, length, volume, then } = this.tunes[now.id];
    const time = context.currentTime;
    // Tras un parón largo sigue donde estaba, en vez de soltar de golpe lo atrasado.
    const late = time - (now.start + (notes[now.next]?.at ?? length));
    if (late > 0) now.start += late;
    for (;;) {
      if (now.next >= notes.length) {
        if (then) {
          if (now.start + length <= time) this.play(then);
          return;
        }
        if (now.start + length > time + AHEAD) return;
        now.start += length;
        now.next = 0;
      }
      const note = notes[now.next];
      if (now.start + note.at > time + AHEAD) return;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = this.buffer(context, note);
      gain.gain.value = note.gain * volume;
      source.connect(gain).connect(now.gain);
      source.start(now.start + note.at);
      now.next++;
    }
  }

  /** Cada nota de cada instrumento se calcula una sola vez. */
  private buffer(context: AudioContext, { instrument, pitch }: Note): AudioBuffer {
    const id = `${instrument}_${pitch}`;
    let buffer = this.notes.get(id);
    if (!buffer) {
      const wave = render({ volume: 1, variation: 0, notes: [{ instrument, pitch, at: 0, gain: 1 }] }, this.data, RATE);
      buffer = context.createBuffer(1, wave.length, RATE);
      buffer.copyToChannel(wave, 0);
      this.notes.set(id, buffer);
    }
    return buffer;
  }
}
