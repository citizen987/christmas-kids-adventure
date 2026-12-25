/** Convierte la receta de un sonido en su onda. Sin navegador: se puede probar y escuchar aparte. */
import type { Noise, Sound, SoundData } from './types.ts';

/** Caída de 60 dB: lo que tarda algo en dejar de oírse. */
const SILENCE = Math.log(1000);
/** Al final se baja a cero en este tiempo, para que no chasquee. */
const FADE = 0.01;

const envelope = (t: number, attack: number, decay: number) =>
  (t < attack ? t / attack : Math.exp((-SILENCE * (t - attack)) / decay));

export function duration(sound: Sound, { instruments }: SoundData): number {
  return Math.max(...sound.notes.map(({ instrument, at }) => {
    const { partials, attack, decay, noise } = instruments[instrument];
    const tone = partials.length ? attack + decay * Math.max(...partials.map(([, , d]) => d)) : 0;
    return at + Math.max(tone, noise ? noise.attack + noise.decay : 0);
  }));
}

/** Un canal, con el pico justo en `sound.volume`: nunca satura. */
export function render(sound: Sound, data: SoundData, rate: number): Float32Array<ArrayBuffer> {
  const wave = new Float32Array(Math.ceil(duration(sound, data) * rate));
  for (const { instrument, pitch, at, gain } of sound.notes) {
    const { partials, attack, decay, noise } = data.instruments[instrument];
    const start = Math.round(at * rate);
    for (const [ratio, strength, length] of partials) {
      const hertz = pitch * ratio;
      // Por encima de la mitad de la frecuencia de muestreo sonaría otra nota.
      if (hertz < rate / 2) addTone(wave, start, rate, hertz, gain * strength, attack, decay * length);
    }
    if (noise) addNoise(wave, start, rate, noise, gain);
  }
  finish(wave, sound.volume, rate);
  return wave;
}

function addTone(wave: Float32Array, start: number, rate: number, hertz: number, gain: number, attack: number, decay: number): void {
  const end = Math.min(wave.length, start + Math.ceil((attack + decay) * rate));
  const step = (2 * Math.PI * hertz) / rate;
  for (let i = start; i < end; i++) wave[i] += gain * envelope((i - start) / rate, attack, decay) * Math.sin(step * (i - start));
}

/** Ruido por un filtro que solo deja pasar una banda y la va moviendo. Siempre el mismo ruido. */
function addNoise(wave: Float32Array, start: number, rate: number, noise: Noise, gain: number): void {
  const total = Math.ceil((noise.attack + noise.decay) * rate);
  const damping = 1;
  let seed = 20251225;
  let [low, band, a1, a2, a3] = [0, 0, 0, 0, 0];
  for (let i = 0; i < total && start + i < wave.length; i++) {
    if (i % 32 === 0) {
      const g = Math.tan((Math.PI * Math.min(noise.from * (noise.to / noise.from) ** (i / total), rate * 0.45)) / rate);
      a1 = 1 / (1 + g * (g + damping));
      a2 = g * a1;
      a3 = g * a2;
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const input = seed / 2 ** 31 - low;
    const passed = a1 * band + a2 * input;
    const under = low + a2 * band + a3 * input;
    band = 2 * passed - band;
    low = 2 * under - low;
    wave[start + i] += gain * noise.gain * envelope(i / rate, noise.attack, noise.decay) * passed;
  }
}

function finish(wave: Float32Array, volume: number, rate: number): void {
  const fade = Math.min(wave.length, Math.round(FADE * rate));
  for (let i = 0; i < fade; i++) wave[wave.length - 1 - i] *= i / fade;
  const peak = wave.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  if (peak > 0) for (let i = 0; i < wave.length; i++) wave[i] *= volume / peak;
}
