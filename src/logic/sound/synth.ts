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

/**
 * Un canal, con el pico justo en `sound.volume`: nunca satura. En un bucle, lo que
 * se sale por el final sigue por el principio, y así no se nota el corte.
 */
export function render(sound: Sound, data: SoundData, rate: number): Float32Array<ArrayBuffer> {
  // Los bucles se escriben más largos y luego se enrollan.
  const wave = new Float32Array(Math.ceil(duration(sound, data) * rate));
  for (const { instrument, pitch, at, gain } of sound.notes) {
    const { partials, attack, decay, noise, glide } = data.instruments[instrument];
    const start = Math.round(at * rate);
    for (const [ratio, strength, length] of partials) {
      const hertz = pitch * ratio;
      // Por encima de la mitad de la frecuencia de muestreo sonaría otra nota.
      if (hertz * Math.max(1, ...(glide ?? [])) < rate / 2) addTone(wave, start, rate, hertz, gain * strength, attack, decay * length, glide);
    }
    if (noise) addNoise(wave, start, rate, noise, gain);
  }
  const { loop, volume } = sound;
  if (!loop) return finish(wave, volume, rate);
  const round = new Float32Array(Math.round(loop * rate));
  wave.forEach((v, i) => { round[i % round.length] += v; });
  return level(round, volume);
}

function addTone(wave: Float32Array, start: number, rate: number, hertz: number, gain: number, attack: number, decay: number, glide: [number, number] = [1, 1]): void {
  const end = Math.min(wave.length, start + Math.ceil((attack + decay) * rate));
  const step = (2 * Math.PI * hertz) / rate;
  const bend = (glide[1] / glide[0]) ** (1 / (end - start));
  let [phase, turn] = [0, step * glide[0]];
  for (let i = start; i < end; i++) {
    wave[i] += gain * envelope((i - start) / rate, attack, decay) * Math.sin(phase);
    phase += turn;
    turn *= bend;
  }
}

/** Ruido por un filtro que solo deja pasar una banda y la va moviendo. Cada nota tiene el suyo, siempre el mismo. */
function addNoise(wave: Float32Array, start: number, rate: number, noise: Noise, gain: number): void {
  const total = Math.ceil((noise.attack + noise.decay) * rate);
  const damping = 1;
  let seed = 20251225 + start;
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

function finish(wave: Float32Array<ArrayBuffer>, volume: number, rate: number): Float32Array<ArrayBuffer> {
  const fade = Math.min(wave.length, Math.round(FADE * rate));
  for (let i = 0; i < fade; i++) wave[wave.length - 1 - i] *= i / fade;
  return level(wave, volume);
}

export function level(wave: Float32Array<ArrayBuffer>, volume: number): Float32Array<ArrayBuffer> {
  const peak = wave.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  if (peak > 0) for (let i = 0; i < wave.length; i++) wave[i] *= volume / peak;
  return wave;
}
