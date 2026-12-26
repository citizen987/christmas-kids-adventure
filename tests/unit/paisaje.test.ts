import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { CUES } from '../../src/logic/sound/types.ts';
import { newState } from '../../src/logic/save/state.ts';
import { ambienceAt, doorBetween, groundAt } from '../../src/logic/world/soundscape.ts';

const world = game.worldFor(newState(game, 'nora', ''));
const { furniture } = world.map;
const at = (type: string) => furniture.find((f) => f.type === type)!;

describe('lo que se oye', () => {
  it.each([
    ['cuarto', 100, 166, 'moqueta_ninos'], ['salón', 180, 300, 'parque'], ['cocina', 376, 434, 'baldosa'],
    ['cabaña', 94, 652, 'tablones'], ['piscina', 420, 700, 'hielo'], ['camino', 272, 710, 'camino'], ['jardín', 60, 780, 'nieve'],
  ])('pasos en %s', (_, x, y, ground) => {
    expect(groundAt(world, { x, y })).toBe(ground);
    expect(game.content.sounds.sounds).toHaveProperty(game.content.steps[ground]);
  });

  it('un ambiente crece al acercarse y llega apagado desde otra zona', () => {
    const fire = at('chimenea');
    const heard = (dy: number, zone?: string) => ambienceAt(world, { x: fire.x, y: fire.y + dy }, zone)[fireSound] ?? 0;
    const fireSound = game.content.furniture.chimenea.ambience!;
    expect(heard(20)).toBe(1);
    expect(heard(70)).toBeLessThan(heard(40));
    expect(heard(70)).toBeGreaterThan(0);
    expect(heard(40, 'cocina')).toBeLessThan(heard(40) / 2);
    expect(heard(150)).toBe(0);
  });

  it('el viento solo se oye fuera', () => {
    const wind = world.map.zones.find((z) => z.id === 'jardin')!.ambience!;
    expect(ambienceAt(world, { x: 60, y: 780 })).toHaveProperty(wind, 1);
    expect(ambienceAt(world, { x: 180, y: 300 })).not.toHaveProperty(wind);
  });

  it('la puerta de casa suena al cruzarla en los dos sentidos, y solo entonces', () => {
    const { x, y } = at('puerta_casa');
    const [inside, outside] = [{ x, y: y - 24 }, { x, y: y - 16 }];
    const sound = game.content.furniture.puerta_casa.passing;
    expect(sound).toBeTruthy();
    expect(doorBetween(world, inside, outside)).toBe(sound);
    expect(doorBetween(world, outside, inside)).toBe(sound);
    expect(doorBetween(world, outside, { x, y })).toBeUndefined();
    expect(doorBetween(world, { x: 60, y: y - 24 }, { x: 60, y: y - 16 })).toBeUndefined();
  });

  it('no sobra ningún sonido', () => {
    const { story, steps, sounds, map, furniture: defs } = game.content;
    const used = new Set<string | undefined>([
      ...CUES, ...Object.values(steps), ...map.zones.map((z) => z.ambience), ...Object.values(defs).flatMap((d) => [d.ambience, d.passing, d.sheds, d.arrives?.sound]), ...Object.values(map.bird), ...map.characters.flatMap((c) => [c.flees?.sound, c.touched?.sound, ...(c.states ?? []).map((s) => s.touched?.sound)]),
      ...story.scenes.flatMap((s) => s.lines.map((l) => l.sound)),
    ]);
    expect(Object.keys(sounds.sounds).filter((id) => !used.has(id))).toEqual([]);
  });
});
