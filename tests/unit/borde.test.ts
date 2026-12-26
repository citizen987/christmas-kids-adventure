import { frames } from 'virtual:atlas';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';

const looks = readdirSync('assets/graficos/personaje').map((file) => file.replace('.png', ''));

describe('el borde claro de los personajes', () => {
  it('lo tiene cada fotograma, con un píxel más por cada lado', () => {
    const people = Object.entries(frames).filter(([id]) => id.startsWith('personaje/'));
    expect(people.length).toBeGreaterThanOrEqual(looks.length * 21);
    for (const [id, { frame: { w, h } }] of people) {
      const rim = frames[`borde/${id}`].frame;
      expect([rim.w, rim.h], id).toEqual([w + 2, h + 2]);
    }
  });

  it('el atlas sigue cabiendo en cualquier móvil', () => {
    for (const { frame: { y, h } } of Object.values(frames)) expect(y + h).toBeLessThanOrEqual(4096);
  });

  it('no delata a quien se hace pasar por un cojín', () => {
    const disguised = game.content.map.characters.flatMap((c) => [c, ...(c.states ?? [])]).filter((c) => c.touched?.blends);
    expect(disguised.map((c) => c.look)).toEqual(['peluson_cojin']);
  });
});
