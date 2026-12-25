import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { duration, render } from '../../src/logic/sound/synth.ts';
import { Node } from '../../tools/content/check.ts';
import { compileSounds } from '../../tools/content/sounds.ts';

const { sounds } = game.content;
const RATE = 44100;
const peak = (wave: Float32Array) => wave.reduce((max, v) => Math.max(max, Math.abs(v)), 0);

describe.each(Object.entries(sounds.sounds))('sonido %s', (id, sound) => {
  const wave = render(sound, sounds, RATE);

  it('tiene el volumen pedido y empieza y acaba sin chasquidos', () => {
    expect(peak(wave)).toBeCloseTo(sound.volume, 4);
    expect(Math.abs(wave[0])).toBeLessThan(0.01);
    expect(Math.abs(wave.at(-1)!)).toBeLessThan(0.001);
  });

  it('se oye enseguida', () => {
    const audible = wave.findIndex((v) => Math.abs(v) > sound.volume / 4);
    expect(audible / RATE).toBeLessThan(0.05);
  });

  it('solo los premios se hacen notar', () => {
    const reward = ['objeto', 'tesoro', 'final'].includes(id);
    if (!reward) expect(duration(sound, sounds)).toBeLessThanOrEqual(1);
    const loudest = Math.max(...Object.entries(sounds.sounds).filter(([k]) => !['objeto', 'tesoro', 'final'].includes(k)).map(([, s]) => s.volume));
    if (reward) expect(sound.volume).toBeGreaterThan(loudest);
  });
});

it('los fallos de los datos dicen dónde están', () => {
  const problems: string[] = [];
  compileSounds(new Node({
    escala: ['do', 'sol'],
    instrumentos: { flauta: { ondas: [[1, 1, 1]], ataque: 5, apagado: 100 } },
    sonidos: { boton: { volumen: 3, notas: [{ con: 'flauta', nota: 'fa5' }, { con: 'tambor' }] }, bocina: { volumen: 1, notas: [] } },
  }, 'sonidos.yaml', problems));
  const all = problems.join('\n');
  expect(all).toContain('sonidos.yaml › sonidos › boton › volumen: tiene que estar entre 0 y 1');
  expect(all).toContain('sonidos.yaml › sonidos › boton › notas › 1 › nota: «fa5» no vale');
  expect(all).toContain('no existe el instrumento «tambor»');
  expect(all).toContain('«bocina» no se reconoce');
  expect(all).toContain('falta «pausa»');
});
