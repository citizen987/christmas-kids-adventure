import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { duration, render } from '../../src/logic/sound/synth.ts';
import { CUES } from '../../src/logic/sound/types.ts';
import { Node } from '../../tools/content/check.ts';
import { compileSounds } from '../../tools/content/sounds.ts';

const { sounds } = game.content;
const RATE = 44100;
const peak = (wave: Float32Array) => wave.reduce((max, v) => Math.max(max, Math.abs(v)), 0);

const all = Object.entries(sounds.sounds);
const cues = all.filter(([id]) => (CUES as readonly string[]).includes(id));

describe.each(all.filter(([, s]) => !s.loop))('sonido %s', (_, sound) => {
  const wave = render(sound, sounds, RATE);

  it('tiene el volumen pedido y empieza y acaba sin chasquidos', () => {
    expect(peak(wave)).toBeCloseTo(sound.volume, 4);
    expect(Math.abs(wave[0])).toBeLessThan(0.01);
    expect(Math.abs(wave.at(-1)!)).toBeLessThan(0.001);
  });
});

describe.each(cues)('en la interfaz, %s', (id, sound) => {
  const wave = render(sound, sounds, RATE);

  it('se oye enseguida', () => {
    const audible = wave.findIndex((v) => Math.abs(v) > sound.volume / 4);
    expect(audible / RATE).toBeLessThan(0.05);
  });

  it('solo los premios se hacen notar', () => {
    const reward = ['objeto', 'tesoro', 'final'].includes(id);
    if (!reward) expect(duration(sound, sounds)).toBeLessThanOrEqual(1);
    const loudest = Math.max(...cues.filter(([k]) => !['objeto', 'tesoro', 'final'].includes(k)).map(([, s]) => s.volume));
    if (reward) expect(sound.volume).toBeGreaterThan(loudest);
  });
});

describe.each(all.filter(([, s]) => s.loop))('ambiente %s', (_, sound) => {
  const wave = render(sound, sounds, 22050);

  it('dura una vuelta y no se nota dónde empieza', () => {
    expect(wave.length).toBe(Math.round(sound.loop! * 22050));
    expect(peak(wave)).toBeCloseTo(sound.volume, 4);
    const steps = wave.map((v, i) => Math.abs(v - wave[(i + 1) % wave.length]));
    expect(steps.at(-1)).toBeLessThanOrEqual(steps.slice(0, -1).reduce((a, b) => Math.max(a, b), 0));
  });

  it('se queda por debajo de los botones', () => expect(sound.volume).toBeLessThan(sounds.sounds.boton.volume));
});

it('los fallos de los datos dicen dónde están', () => {
  const problems: string[] = [];
  compileSounds(new Node({
    escala: ['do', 'sol'],
    instrumentos: { flauta: { ondas: [[1, 1, 1]], ataque: 5, apagado: 100 } },
    sonidos: { boton: { volumen: 3, notas: [{ con: 'flauta', nota: 'fa5' }, { con: 'tambor' }] }, bocina: { volumen: 1, notas: [] } },
  }, 'sonidos.yaml', problems));
  const said = problems.join('\n');
  expect(said).toContain('sonidos.yaml › sonidos › boton › volumen: tiene que estar entre 0 y 1');
  expect(said).toContain('sonidos.yaml › sonidos › boton › notas › 1 › nota: «fa5» no vale');
  expect(said).toContain('no existe el instrumento «tambor»');
  expect(said).toContain('falta «pausa»');
});
