/**
 * Hace sonar los sonidos con Web Audio. No sabe quién los pide ni cómo son: eso está en `data/sonidos.yaml`.
 * Si el navegador no puede, el juego sigue en silencio.
 */
import { render } from '../logic/sound/synth.ts';
import type { Cue, Level, SoundData, Syllable, Vowel } from '../logic/sound/types.ts';
import { renderVowel } from '../logic/sound/voice.ts';

const GAIN: Record<Level, number> = { normal: 1, suave: 0.35, no: 0 };
/** Dos toques casi a la vez suenan como uno. */
const GAP_MS = 50;
/** Si el móvil tarda más en despertar el audio, el sonido ya no viene a cuento. */
const LATE_MS = 400;
const REMEMBERED = 20;
/** Lo que tarda un ambiente en subir o bajar, y en apagarse del todo. */
const FADE_SECONDS = 0.35;
const GONE_SECONDS = 2;
/** Ni los bucles ni las voces llevan agudos: con la mitad de muestras basta y se calculan antes. */
const LOW_RATE = 22050;

/** Callar a quien habla, sin chasquido. */
const HUSH_SECONDS = 0.02;

interface Loop { source: AudioBufferSourceNode; gain: GainNode; target: number }

export class Player {
  level: Level = 'normal';
  /** Lo último que ha sonado, para las pruebas. */
  readonly recent: string[] = [];
  private context: AudioContext | null = null;
  /** Quien habla ahora. Cada frase tiene la suya, para callarla entera. */
  private speech: { gain?: GainNode } | null = null;
  private readonly loops = new Map<string, Loop>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly playedAt = new Map<string, number>();

  constructor(private readonly data: SoundData) {}

  /** Un momento de la interfaz. */
  play(cue: Cue): void {
    this.playWorld(cue);
  }

  /** Ambientes que se oyen ahora, para las pruebas. */
  get around(): string[] {
    return [...this.loops.keys()];
  }

  /** Pone cada ambiente a su fuerza, de 0 a 1. Los que no están en `mix` se apagan. */
  ambience(mix: Record<string, number>): void {
    const { context, loops } = this;
    // Nunca abre ni despierta el audio: para eso hace falta un toque.
    if (context?.state !== 'running') return;
    const now = context.currentTime;
    const heard = this.level === 'no' ? {} : mix;
    for (const [id, loop] of loops) {
      if (heard[id]) continue;
      loop.gain.gain.setTargetAtTime(0, now, FADE_SECONDS);
      loop.source.stop(now + GONE_SECONDS);
      loops.delete(id);
    }
    for (const [id, strength] of Object.entries(heard)) {
      const target = strength * GAIN[this.level];
      const loop = loops.get(id) ?? this.startLoop(context, id);
      if (Math.abs(loop.target - target) < 0.01) continue;
      loop.target = target;
      loop.gain.gain.setTargetAtTime(target, now, FADE_SECONDS);
    }
  }

  private startLoop(context: AudioContext, id: string): Loop {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = this.buffer(context, id);
    source.loop = true;
    gain.gain.value = 0;
    source.connect(gain).connect(context.destination);
    source.start();
    const loop = { source, gain, target: 0 };
    this.loops.set(id, loop);
    return loop;
  }

  /** Un sonido del mundo, por el nombre que le dan los datos. */
  playWorld(cue: string): void {
    const asked = performance.now();
    if (this.level === 'no' || document.hidden || asked - (this.playedAt.get(cue) ?? -Infinity) < GAP_MS) return;
    const context = this.open();
    if (!context) return;
    this.playedAt.set(cue, asked);
    if (context.state === 'running') return this.start(context, cue);
    // Dormido, o cortado por una llamada: solo se despierta con un toque, y este puede serlo.
    context.resume().then(() => { if (performance.now() - asked < LATE_MS) this.start(context, cue); }, () => {});
  }

  /** El balbuceo de una frase, con la voz de `who`, dentro de `delay` segundos. Calla al que estuviera hablando. */
  speak(who: string, syllables: Syllable[], delay = 0): void {
    this.hush();
    const context = this.level === 'no' || document.hidden || !syllables.length ? null : this.open();
    if (!context) return;
    const speech: { gain?: GainNode } = this.speech = {};
    const asked = performance.now();
    const begin = () => {
      if (this.speech !== speech || performance.now() - asked > LATE_MS) return;
      const gain = speech.gain = context.createGain();
      gain.gain.value = GAIN[this.level];
      gain.connect(context.destination);
      const start = context.currentTime + delay;
      for (const { at, vowel, pitch } of syllables) {
        const source = context.createBufferSource();
        source.buffer = this.vowel(context, who, vowel);
        source.playbackRate.value = pitch;
        source.connect(gain);
        source.start(start + at);
      }
      this.remember(`voz_${who}`);
    };
    if (context.state === 'running') begin();
    else context.resume().then(begin, () => {});
  }

  hush(): void {
    const { context, speech } = this;
    this.speech = null;
    if (!context || !speech?.gain) return;
    const { gain } = speech;
    gain.gain.setTargetAtTime(0, context.currentTime, HUSH_SECONDS);
    // Suelta también las sílabas que faltaban.
    setTimeout(() => gain.disconnect(), HUSH_SECONDS * 8000);
  }

  /** Al cambiar de app. El siguiente sonido lo despierta. */
  sleep(): void {
    this.hush();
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

  private start(context: AudioContext, cue: string): void {
    const source = context.createBufferSource();
    const gain = context.createGain();
    const { variation } = this.data.sounds[cue];
    source.buffer = this.buffer(context, cue);
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * variation;
    gain.gain.value = GAIN[this.level];
    source.connect(gain).connect(context.destination);
    source.start();
    this.remember(cue);
  }

  private remember(cue: string): void {
    this.recent.push(cue);
    if (this.recent.length > REMEMBERED) this.recent.shift();
  }

  private vowel(context: AudioContext, who: string, vowel: Vowel): AudioBuffer {
    return this.cached(context, `voz_${who}_${vowel}`, LOW_RATE, () => renderVowel(this.data.voices[who], vowel, this.data.speech, LOW_RATE));
  }

  /** Cada sonido se calcula la primera vez que hace falta. */
  private buffer(context: AudioContext, cue: string): AudioBuffer {
    const sound = this.data.sounds[cue];
    const rate = sound.loop ? LOW_RATE : context.sampleRate;
    return this.cached(context, cue, rate, () => render(sound, this.data, rate));
  }

  private cached(context: AudioContext, id: string, rate: number, make: () => Float32Array<ArrayBuffer>): AudioBuffer {
    let buffer = this.buffers.get(id);
    if (!buffer) {
      const wave = make();
      buffer = context.createBuffer(1, wave.length, rate);
      buffer.copyToChannel(wave, 0);
      this.buffers.set(id, buffer);
    }
    return buffer;
  }
}
