/** `npm run sonidos`: guarda cada sonido como WAV en `test-results/sonidos/`, y todos seguidos en `todos.wav`. Las voces dicen su primera frase. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from '../src/logic/sound/synth.ts';
import { babble } from '../src/logic/sound/speech.ts';
import { renderVowel } from '../src/logic/sound/voice.ts';
import type { Tune } from '../src/logic/sound/types.ts';
import { compile } from './content/compile.ts';

const RATE = 44100;
const folder = fileURLToPath(new URL('../test-results/sonidos/', import.meta.url));

function wav(wave: Float32Array): Buffer {
  const file = Buffer.alloc(44 + wave.length * 2);
  file.write('RIFF', 0);
  file.writeUInt32LE(36 + wave.length * 2, 4);
  file.write('WAVEfmt ', 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20); // sin comprimir
  file.writeUInt16LE(1, 22); // un canal
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 2, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write('data', 36);
  file.writeUInt32LE(wave.length * 2, 40);
  wave.forEach((v, i) => file.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
  return file;
}

const { sounds, music, story, texts, languages, heroes } = compile();

/** Lo mismo que hace el reproductor: las vocales, una detrás de otra, a su altura. */
function speak(who: string): Float32Array {
  const voice = sounds.voices[who];
  const line = story.scenes.flatMap((s) => s.lines).find((l) => l.who === (heroes.includes(who) ? 'yo' : who))!;
  const syllables = babble(texts[languages[0].id][line.text].replace('{hero}', 'Nora'), voice, 45);
  const wave = new Float32Array(Math.ceil(((syllables.at(-1)?.at ?? 0) + sounds.speech.length * 1.5) * RATE));
  for (const { at, vowel, pitch } of syllables) {
    const syllable = renderVowel(voice, vowel, sounds.speech, RATE);
    for (let i = 0; i * pitch < syllable.length; i++) wave[Math.round(at * RATE) + i] += syllable[Math.floor(i * pitch)];
  }
  return wave;
}

mkdirSync(folder, { recursive: true });
const all: number[] = [];
/** Una vuelta de una pieza, sin el descanso. */
function perform({ notes, volume }: Tune): Float32Array {
  const TAIL = 2;
  const wave = new Float32Array(Math.ceil((notes.at(-1)!.at + TAIL) * RATE));
  const made = new Map<string, Float32Array>();
  for (const { instrument, pitch, at, gain } of notes) {
    const id = `${instrument}_${pitch}`;
    if (!made.has(id)) made.set(id, render({ volume, variation: 0, notes: [{ instrument, pitch, at: 0, gain: 1 }] }, sounds, RATE));
    made.get(id)!.forEach((v, i) => { wave[Math.round(at * RATE) + i] += v * gain; });
  }
  return wave;
}

const waves: [string, Float32Array][] = [
  ...Object.entries(sounds.sounds).map(([id, sound]): [string, Float32Array] => [id, render(sound, sounds, RATE)]),
  ...Object.keys(sounds.voices).map((who): [string, Float32Array] => [`voz_${who}`, speak(who)]),
];
for (const [id, wave] of waves) {
  writeFileSync(`${folder}${id}.wav`, wav(wave));
  console.log(`${(all.length / RATE).toFixed(1).padStart(5)} s  ${id} (${Math.round((wave.length / RATE) * 1000)} ms)`);
  for (const v of wave) all.push(v);
  for (let i = 0; i < RATE * 0.6; i++) all.push(0);
}
for (const [id, tune] of Object.entries(music)) {
  const wave = perform(tune);
  writeFileSync(`${folder}musica_${id}.wav`, wav(wave));
  console.log(`         musica_${id} (${Math.round(wave.length / RATE)} s)`);
}
writeFileSync(`${folder}todos.wav`, wav(Float32Array.from(all)));
console.log(`Guardados en ${folder}`);
