/** El reproductor de música, con un audio de mentira cuyo reloj se mueve a mano. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Device } from '../../src/audio/device.ts';
import { Music } from '../../src/audio/music.ts';
import { game } from '../../src/content.ts';
import type { Tune, TuneId } from '../../src/logic/sound/types.ts';

const note = (at: number) => ({ instrument: 'cajita', pitch: 440, at, gain: 1 });
const tunes: Record<TuneId, Tune> = {
  menu: { volume: 0.1, length: 4, notes: [note(0), note(2)] },
  casa: { volume: 0.1, length: 9, notes: [note(0)] },
  fiesta: { volume: 0.1, length: 3, notes: [note(0), note(1)], then: 'casa' },
};
let played: number[];
let clock: { currentTime: number };
let music: Music;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('document', { hidden: false });
  played = [];
  const node = () => ({ gain: { value: 0, setTargetAtTime() {} }, connect: (next: unknown) => next, disconnect() {} });
  const context = {
    currentTime: 0, state: 'running', createGain: node,
    createBuffer: () => ({ copyToChannel() {} }),
    createBufferSource: () => ({ ...node(), start: (at: number) => played.push(Math.round((at - 0.3) * 10) / 10) }),
  };
  clock = context;
  music = new Music(tunes, game.content.sounds, { context, open: () => context } as unknown as Device);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

function wait(seconds: number) {
  for (let i = 0; i < seconds * 5; i++) { clock.currentTime += 0.2; vi.advanceTimersByTime(200); }
}

it('repite la pieza sin perder el compás', () => {
  music.play('menu');
  wait(9);
  expect(played).toEqual([0, 2, 4, 6, 8]);
});

it('tras un parón sigue por donde iba, sin soltar de golpe lo atrasado', () => {
  music.play('menu');
  clock.currentTime = 30;
  vi.advanceTimersByTime(200);
  expect(played).toEqual([0, 29.7]);
  wait(4);
  expect(played.slice(2)).toEqual([31.7, 33.7]);
});

it('la del final suena una vez y deja paso a la de la casa', () => {
  music.play('fiesta', 1.3);
  expect(played).toEqual([]);
  wait(3);
  expect(music.playing).toBe('fiesta');
  expect(played).toEqual([1, 2]);
  wait(2);
  expect(music.playing).toBe('casa');
  expect(played).toHaveLength(3);
});

it('sin volumen, no toca nada', () => {
  music.level = 'no';
  music.play('menu');
  wait(3);
  expect(played).toEqual([]);
  expect(music.playing).toBeNull();
  music.level = 'suave';
  expect(music.playing).toBe('menu');
});
