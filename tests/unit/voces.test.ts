import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { babble, HIGHEST, LOWEST } from '../../src/logic/sound/speech.ts';
import { VOWELS } from '../../src/logic/sound/types.ts';
import { renderVowel } from '../../src/logic/sound/voice.ts';
import { Node } from '../../tools/content/check.ts';
import { SoundReader } from '../../tools/content/sounds.ts';
import { readSources } from '../../tools/content/read.ts';

const { sounds, story, characters } = game.content;
const voice = { pitch: 300, timbre: 1, rhythm: 0.05, tune: [0.7, 0.8, 1, 1.1, 1.3, 1.5, 1.7] };
const say = (text: string, rhythm = 0.05) => babble(text, { ...voice, rhythm }, 10);
const vowels = (text: string) => say(text).map((s) => s.vowel).join('');

describe('el balbuceo', () => {
  it('dice las vocales, con acentos y juntando las seguidas', () => {
    expect(vowels('¡Qué pingüino, Román!')).toBe('eiuooa');
    expect(vowels('Happy day')).toBe('aia');
  });

  it('calla en lo que cuenta el narrador y si no hay vocales', () => {
    expect(vowels('Hola (mira la mesa) tú')).toBe('oau');
    expect(say('(Zuco mira el pavo).')).toEqual([]);
    expect(say('Zzz…')).toEqual([]);
  });

  it('va con las letras que se escriben, sin pisarse', () => {
    expect(say('pa pe').map((s) => s.at)).toEqual([0.1, 0.4]);
    const times = say('patatapatata', 0.35).map((s) => s.at);
    times.slice(1).forEach((t, i) => expect(t - times[i]).toBeGreaterThanOrEqual(0.35));
  });

  it('sube al preguntar y baja al terminar', () => {
    const last = (text: string) => say(text).at(-1)!.pitch;
    expect(last('¿Vienes?')).toBeGreaterThan(last('¡Vienes!'));
    expect(last('¡Vienes!')).toBeGreaterThan(last('Vienes.'));
    expect(say('¿Sí? No.').map((s) => s.pitch)).toEqual([voice.tune[3 - LOWEST], voice.tune[0]]);
  });
});

describe('las voces', () => {
  const ids = Object.keys(sounds.voices);

  it('todos tienen la suya, distinta, menos los perros', () => {
    expect(characters.filter((c) => !ids.includes(c)).sort()).toEqual(['siro', 'zuco']);
    expect(new Set(Object.values(sounds.voices).map((v) => v.pitch)).size).toBe(ids.length);
    for (const v of Object.values(sounds.voices)) expect(v.tune).toHaveLength(HIGHEST - LOWEST + 1);
  });

  it('lo que no dice una voz lo dice un sonido, o lo cuenta el narrador', () => {
    const text = (key: string) => game.content.texts[game.content.languages[0].id][key];
    const mute = story.scenes.flatMap((s) => s.lines).filter((l) => ['zuco', 'siro'].includes(l.who) && !l.sound && !text(l.text).startsWith('('));
    expect(mute.map((l) => text(l.text))).toEqual([]);
  });

  it.each(ids)('la de %s es un susurro sin chasquidos', (id) => {
    for (const vowel of VOWELS) {
      const wave = renderVowel(sounds.voices[id], vowel, sounds.speech, 22050);
      const peak = wave.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
      expect(peak).toBeCloseTo(sounds.speech.volume, 4);
      expect(Math.max(Math.abs(wave[0]), Math.abs(wave.at(-1)!))).toBeLessThan(0.005);
    }
    expect(sounds.speech.volume).toBeLessThanOrEqual(0.2);
  });

  it('una voz mal escrita dice dónde está el fallo', () => {
    const problems: string[] = [];
    const reader = new SoundReader(new Node(readSources()['sonidos.yaml'], 'sonidos.yaml', problems));
    reader.voice('ana', new Node({ tono: 'fa4', timbre: 9, ritmo: 80 }, 'personajes.yaml › ana › voz', problems));
    expect(problems.join('\n')).toContain('personajes.yaml › ana › voz › tono: «fa4» no vale');
    expect(problems.join('\n')).toContain('timbre: tiene que estar entre 0.6 y 1.6');
  });
});
