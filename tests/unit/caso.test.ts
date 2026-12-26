/** La hoja del caso: solo cuenta lo que ya se ha descubierto. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState, progress, type GameState } from '../../src/logic/save/state.ts';
import { caseSheet, isDiscovery } from '../../src/logic/story/casefile.ts';
import { compile } from '../../tools/content/compile.ts';
import { readSources } from '../../tools/content/read.ts';
import { go, start } from './ayudas.ts';

const gifts = game.content.collections.find((c) => c.id === 'regalos')!.items;
const state = (change: Partial<GameState> = {}) => ({ ...newState(game, 'nora', 'Copo'), seen: ['inicio.nota'], ...change });
const statuses = (s: GameState) => caseSheet(game, s)?.entries.map((e) => e.status);
const note = (s: GameState) => game.content.texts.es[`case.note.${caseSheet(game, s)!.note}`];

describe('la hoja del caso', () => {
  it('no existe hasta leer la nota o encontrar un regalo', () => {
    expect(caseSheet(game, state({ seen: [] }))).toBeUndefined();
    expect(progress(game, state({ seen: [] })).collections).toEqual([]);
    expect(statuses(state())).toEqual(['lost', 'lost', 'lost', 'lost']);
    expect(progress(game, state()).collections).toMatchObject([{ id: 'regalos', done: 0, total: 4 }]);
    expect(statuses(state({ seen: [], inventory: [gifts[0]] }))?.[0]).toBe('back');
  });

  it.each([['regalo_rojo', 'zuco', 'zuco_encima'], ['regalo_azul', 'siro', 'siro_abrazado'], ['regalo_dorado', 'bruno', 'muneco_sin_nada']])('%s: al hablar con quien lo tiene sale dónde está', (item, id, art) => {
    const s = start();
    s.state.seen.push('inicio.nota');
    go(s, { kind: 'character', id });
    const found = caseSheet(game, s.state)!.entries.filter((e) => e.status === 'found');
    expect(found).toEqual([{ item, status: 'found', art }]);
  });

  it('el morado no lo tiene nadie: sale la bañera', () => {
    expect(caseSheet(game, state({ flags: ['quiere_baston'] }))!.entries.at(-1)).toEqual({ item: 'regalo_morado', status: 'found', art: 'banera_llena' });
  });

  it.each([
    ['regalo_rojo', ['zuco_se_aparta'], 'zuco_se_va'], ['regalo_azul', ['siro_se_despierta'], 'siro_con_pelota'],
    ['regalo_dorado', ['quiere_arreglar', 'con_nariz', 'con_bufanda'], 'muneco_terminado'], ['regalo_morado', ['quiere_baston', 'banera_vacia'], 'banera_vacia'],
  ])('%s: libre desde que se puede coger hasta que se coge', (item, flags, art) => {
    const entry = (change: Partial<GameState>) => caseSheet(game, state({ flags, ...change }))!.entries.find((e) => e.item === item);
    expect(entry({ flags: flags.slice(0, -1) })?.status).not.toBe('free');
    expect(entry({})).toEqual({ item, status: 'free', art });
    expect(entry({ inventory: [item], taken: [item] })).toEqual({ item, status: 'back' });
  });

  it.each([['con_nariz', 'muneco_con_nariz'], ['con_bufanda', 'muneco_con_bufanda']])('el muñeco sale como está: %s', (flag, art) => {
    expect(caseSheet(game, state({ flags: ['quiere_arreglar', flag] }))!.entries[2]).toEqual({ item: 'regalo_dorado', status: 'found', art });
  });

  it('el pie cambia con los cuatro regalos y al cerrar el caso', () => {
    expect(note(state())).toContain('Dice que no ha sido');
    expect(note(state({ inventory: gifts }))).toContain('huellas');
    expect(note(state({ inventory: gifts, flags: ['invitado'] }))).toContain('Caso cerrado');
  });

  it('averiguar dónde está algo es un descubrimiento; abrir la hoja o recuperar un regalo, no', () => {
    const [closed, open, found, back] = [state({ seen: [] }), state(), state({ flags: ['quiere_baston'] }), state({ flags: ['quiere_baston'], inventory: ['regalo_morado'] })].map((s) => caseSheet(game, s));
    expect(isDiscovery(open, found)).toBe(true);
    expect(isDiscovery(found, found)).toBe(false);
    // Que quede libre solo es novedad si no se sabía dónde estaba.
    const free = caseSheet(game, state({ flags: ['quiere_baston', 'banera_vacia'] }));
    expect(isDiscovery(found, free)).toBe(false);
    expect(isDiscovery(open, free)).toBe(true);
    expect(isDiscovery(found, back)).toBe(false);
    expect(isDiscovery(closed, open)).toBe(false);
    expect(isDiscovery(closed, found)).toBe(false);
  });

  it('avisa de lo que está mal escrito', () => {
    const problems = (change: (c: Record<string, any>) => void) => {
      const sources = structuredClone(readSources());
      change(sources['caso.yaml'] as Record<string, any>);
      try { compile(sources); } catch (e) { return (e as Error).message; }
      return '';
    };
    expect(problems((c) => { delete c.objetos.regalo_azul; })).toContain('falta «regalo_azul»');
    expect(problems((c) => { delete c.objetos.regalo_dorado.descubierto.estados[0].si; })).toContain('falta «si»');
    expect(problems((c) => { delete c.sospechoso.notas[0].si; })).toContain('menos la última');
  });
});
