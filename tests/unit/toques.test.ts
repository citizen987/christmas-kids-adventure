import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { follow, facingFor } from '../../src/logic/world/facing.ts';
import { babble } from '../../src/logic/sound/speech.ts';
import { Node } from '../../tools/content/check.ts';
import { readSources } from '../../tools/content/read.ts';
import { SoundReader } from '../../tools/content/sounds.ts';
import { readTouched } from '../../tools/content/things.ts';
import { go, start } from './ayudas.ts';

describe('seguir con la mirada', () => {
  it('se gira cuando está claro', () => {
    expect(follow('down', 50, 10)).toBe('right');
    expect(follow('right', -50, 10)).toBe('left');
    expect(follow('up', 5, 40)).toBe('down');
  });

  it('en diagonal no baila de un lado a otro', () => {
    for (const from of ['right', 'down'] as const) {
      const seen = Array.from({ length: 20 }, (_, i) => follow(from, 30 + (i % 2), 30 + ((i + 1) % 2)));
      expect(new Set(seen)).toEqual(new Set([from]));
    }
    expect(facingFor(31, 30)).not.toBe(facingFor(30, 31));
  });
});

describe('lo que se ha tocado', () => {
  it('se sabe mientras se va hacia ello, y no después', () => {
    const s = start();
    const [who] = s.world.characters;
    expect(s.heading).toBeUndefined();
    s.tap({ kind: 'character', id: who.id });
    expect(s.heading).toEqual({ kind: 'character', id: who.id });
    go(s, { kind: 'character', id: who.id });
    expect(s.heading).toBeUndefined();
  });

  it('todos contestan: con su voz o con un sonido', () => {
    const { voices, speech } = game.content.sounds;
    const mute = start().world.map.characters.filter((c) => !c.touched?.sound && !voices[c.id]);
    expect(mute.map((c) => c.id)).toEqual([]);
    for (const voice of Object.values(voices)) expect(babble(speech.call, voice, 18).length).toBeGreaterThan(0);
  });

  it('dormido o disimulando, no se vuelve; despierto, sí', () => {
    const s = start();
    const siro = () => s.world.map.characters.find((c) => c.id === 'siro')!.touched;
    expect(siro()).toEqual({ sound: 'ronquido', still: true });
    s.state.flags.push('siro_se_despierta');
    s.world = s.game.worldFor(s.state);
    expect(siro()).toEqual({ sound: 'ladrido_siro' });
  });

  it('un sonido que no existe dice dónde está', () => {
    const problems: string[] = [];
    const reader = new SoundReader(new Node(readSources()['sonidos.yaml'], 'sonidos.yaml', problems));
    readTouched(new Node({ suena: 'bocina' }, 'personajes.yaml › zuco › al_tocarlo', problems), reader);
    expect(problems.join('\n')).toContain('personajes.yaml › zuco › al_tocarlo › suena');
  });
});
