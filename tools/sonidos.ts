/** `npm run sonidos`: guarda cada sonido como WAV en `test-results/sonidos/`, y todos seguidos en `todos.wav`. Las voces dicen su primera frase. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from '../src/logic/sound/synth.ts';
import { babble } from '../src/logic/sound/speech.ts';
import { renderVowel } from '../src/logic/sound/voice.ts';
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

const { sounds, story, texts, languages, heroes } = compile();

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
writeFileSync(`${folder}todos.wav`, wav(Float32Array.from(all)));
console.log(`Guardados en ${folder}`);
