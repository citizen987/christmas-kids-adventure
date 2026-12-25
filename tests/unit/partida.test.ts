/** La partida real, con el guion de `data/`. No depende de lo que digan los diálogos. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { Game } from '../../src/logic/game.ts';
import { pickLanguage, Translator } from '../../src/logic/i18n.ts';
import { cleanName } from '../../src/logic/save/state.ts';
import type { GameEvent } from '../../src/logic/session.ts';
import { compile } from '../../tools/content/compile.ts';
import { readSources } from '../../tools/content/read.ts';
import { center, go, said, start } from './ayudas.ts';

const { map } = game.content;

it.each(game.heroes)('con %s se completa visitándolo todo y hablando con todo el mundo', (hero) => {
  // Sin lo que pida la historia para acabar: eso lo juega historia.test.ts.
  const sources = structuredClone(readSources());
  const rules = sources['juego.yaml'] as Record<string, object>;
  rules.final = { ...rules.final, si: [{ visitada: 'todas' }, { saludado: 'todos' }] };
  const s = start(hero, new Game(compile(sources)));
  const events: GameEvent[] = [];
  for (const c of s.world.characters) {
    const now = go(s, { kind: 'character', id: c.id });
    expect(said(now), c.id).toBeDefined();
    events.push(...now);
  }
  for (const room of map.rooms) {
    expect(s.state.finished).toBe(s.state.visitedRooms.length === map.rooms.length);
    events.push(...go(s, { kind: 'floor', ...center(room.shapes[0]) }));
  }
  expect(s.state.finished).toBe(true);
  expect(events.filter((e) => e.type === 'finished')).toHaveLength(1);
});

it.each(game.heroes)('con %s, todos siguen teniendo algo que decir por mucho que se insista', (hero) => {
  const s = start(hero);
  for (const c of s.world.characters) for (let i = 0; i < 4; i++) expect(said(go(s, { kind: 'character', id: c.id })), c.id).toBeDefined();
});

it('todo está traducido (si falla: npm run datos dice qué falta)', () => {
  expect(game.content.untranslated).toEqual([]);
});

describe('nombre y textos', () => {
  it('elige el idioma del móvil, o el original si no está', () => {
    const available = ['es', 'ca', 'en'];
    expect(pickLanguage(['ca-ES', 'es-ES'], available)).toBe('ca');
    expect(pickLanguage(['fr-FR', 'en-GB'], available)).toBe('en');
    expect(pickLanguage(['de'], available)).toBe('es');
    expect(pickLanguage([], available)).toBe('es');
  });

  it('cambia de idioma sobre la marcha', () => {
    const tr = new Translator({ es: { a: 'Hola' }, ca: { a: 'Bon dia' } }, 'es');
    const { t } = tr;
    expect(t('a')).toBe('Hola');
    tr.language = 'ca';
    expect(t('a')).toBe('Bon dia');
  });

  it('limpia el nombre', () => {
    expect(cleanName('  Ana   Mar ', 'Nora')).toBe('Ana Mar');
    expect(cleanName('   ', 'Aleix')).toBe('Aleix');
    expect(cleanName('{hero}\n', 'Nora')).toBe('hero');
    expect(Array.from(cleanName('🎄'.repeat(20), 'Nora'))).toHaveLength(12);
  });

  it('sustituye parámetros y muestra las claves que faltan', () => {
    const { t } = new Translator({ es: { saludo: 'Hola, {hero}' } }, 'es');
    expect(t('saludo', { hero: '$& X' })).toBe('Hola, $& X');
    expect(t('no.existe')).toBe('no.existe');
  });
});
