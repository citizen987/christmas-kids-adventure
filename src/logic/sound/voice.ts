/** Fabrica una vocal: un zumbido con muchos armónicos, más fuertes cerca de los tonos que hacen que suene a «a» o a «i». */
import { level } from './synth.ts';
import type { SpeechData, Voice, Vowel } from './types.ts';

const TOP = 5000;
/** La boca se abre y se cierra. */
const ATTACK = 0.012;
const RELEASE = 0.045;
/** Cada sílaba entra un poco por debajo de su nota y sube. */
const SCOOP = 0.06;
const SCOOP_SECONDS = 0.02;
const WEIGHTS = [1, 0.6, 0.25];

function strength(hertz: number, formants: number[], timbre: number): number {
  return formants.reduce((sum, f, i) => {
    const centre = f * timbre;
    return sum + WEIGHTS[i] * Math.exp(-(((hertz - centre) / (90 + centre * 0.12)) ** 2));
  }, 0.04);
}

export function renderVowel(voice: Voice, vowel: Vowel, { volume, length, vowels }: SpeechData, rate: number): Float32Array<ArrayBuffer> {
  const wave = new Float32Array(Math.round(length * rate));
  for (let n = 1; n * voice.pitch < Math.min(TOP, rate / 2); n++) {
    const gain = strength(n * voice.pitch, vowels[vowel], voice.timbre) / Math.sqrt(n);
    let phase = 0;
    for (let i = 0; i < wave.length; i++) {
      const t = i / rate;
      wave[i] += gain * Math.sin(phase);
      phase += (2 * Math.PI * n * voice.pitch * (1 - SCOOP * Math.max(0, 1 - t / SCOOP_SECONDS))) / rate;
    }
  }
  for (let i = 0; i < wave.length; i++) {
    const t = i / rate;
    wave[i] *= Math.min(1, t / ATTACK, (length - t) / RELEASE);
  }
  return level(wave, volume);
}
