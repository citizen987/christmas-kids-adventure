/**
 * Hace sonar los sonidos con Web Audio. No sabe quién los pide ni cómo son: eso está en `data/sonidos.yaml`.
 * Si el navegador no puede, el juego sigue en silencio.
 */
import { render } from '../logic/sound/synth.ts';
import type { Cue, Level, SoundData } from '../logic/sound/types.ts';

const GAIN: Record<Level, number> = { normal: 1, suave: 0.35, no: 0 };
/** Dos toques casi a la vez suenan como uno. */
const GAP_MS = 50;
/** Si el móvil tarda más en despertar el audio, el sonido ya no viene a cuento. */
const LATE_MS = 400;
const REMEMBERED = 20;

export class Player {
  level: Level = 'normal';
  /** Lo último que ha sonado, para las pruebas. */
  readonly recent: Cue[] = [];
  private context: AudioContext | null = null;
  private readonly buffers = new Map<Cue, AudioBuffer>();
  private readonly playedAt = new Map<Cue, number>();

  constructor(private readonly data: SoundData) {}

  play(cue: Cue): void {
    const asked = performance.now();
    if (this.level === 'no' || document.hidden || asked - (this.playedAt.get(cue) ?? -Infinity) < GAP_MS) return;
    const context = this.open();
    if (!context) return;
    this.playedAt.set(cue, asked);
    if (context.state === 'running') return this.start(context, cue);
    // Dormido, o cortado por una llamada: solo se despierta con un toque, y este puede serlo.
    context.resume().then(() => { if (performance.now() - asked < LATE_MS) this.start(context, cue); }, () => {});
  }

  /** Al cambiar de app. El siguiente sonido lo despierta. */
  sleep(): void {
    if (this.context?.state === 'running') this.context.suspend().catch(() => {});
  }

  /** El audio se abre con el primer toque: antes, los navegadores no lo permiten. */
  private open(): AudioContext | null {
    if (this.context || !('AudioContext' in window) || navigator.userActivation?.hasBeenActive === false) return this.context;
    try {
      // En iPhone: respeta el interruptor de silencio y no corta la música que ya suene.
      const { audioSession } = navigator as { audioSession?: { type: string } };
      if (audioSession) audioSession.type = 'ambient';
      this.context = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      // Sin audio disponible: se juega en silencio.
    }
    return this.context;
  }

  private start(context: AudioContext, cue: Cue): void {
    const source = context.createBufferSource();
    const gain = context.createGain();
    const { variation } = this.data.sounds[cue];
    source.buffer = this.buffer(context, cue);
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * variation;
    gain.gain.value = GAIN[this.level];
    source.connect(gain).connect(context.destination);
    source.start();
    this.recent.push(cue);
    if (this.recent.length > REMEMBERED) this.recent.shift();
  }

  /** Cada sonido se calcula la primera vez que hace falta. */
  private buffer(context: AudioContext, cue: Cue): AudioBuffer {
    let buffer = this.buffers.get(cue);
    if (!buffer) {
      const wave = render(this.data.sounds[cue], this.data, context.sampleRate);
      buffer = context.createBuffer(1, wave.length, context.sampleRate);
      buffer.copyToChannel(wave, 0);
      this.buffers.set(cue, buffer);
    }
    return buffer;
  }
}
