/** El sistema de escenas, con un guion inventado sobre el escenario real. */
import { describe, expect, it } from 'vitest';
import { compile } from '../../tools/content/compile.ts';
import { parseSource, readSources } from '../../tools/content/read.ts';
import { Game } from '../../src/logic/game.ts';
import { parseState } from '../../src/logic/save/parse.ts';
import { progress, usable } from '../../src/logic/save/state.ts';
import { go, said, start } from './ayudas.ts';
import { explore } from './jugador.ts';

const PUZZLE = `
sin_permiso:
  cuando: {coger: galleta}
  si: [{no: {marca: permiso}}]
  repite: true
  dice:
    - Mejor le pregunto a Elisa.
coge_galleta:
  cuando: {coger: galleta}
  dice:
    - ¡Mía!
  hace: [{dar: galleta}]
elisa_permiso:
  cuando: {hablar: elisa}
  si: [{saludado: elisa}, {no: {vista: puzle.zuco_come}}]
  repite: true
  dice:
    - Coge la galleta.
    - yo: ¡Gracias!
    - acompanante: ¿Y para mí?
  hace: [{marcar: permiso}]
zuco_come:
  cuando: {usar: galleta, con: zuco}
  dice:
    - ¡Ñam!
  hace: [{quitar: galleta}, {marcar: zuco_contento}]
zuco_contento:
  cuando: {hablar: zuco}
  si: [{marca: zuco_contento}]
  repite: true
  dice:
    - ¡Guau!
llega_a_cocina:
  cuando: {entrar: cocina}
  si: [{visitada: salon}]
  dice:
    - Huele a canela.
planta_del_bano:
  cuando: {tocar: planta, en: bano}
  dice:
    - Es de plástico.
regar:
  cuando: {usar: galleta, con: banera}
  dice:
    - ¡Al agua!
`;
/** Los datos reales con otro capítulo delante y, si se quiere, algún archivo cambiado. */
function build(chapter: string, change: Record<string, (text: Record<string, unknown>) => unknown> = {}) {
  const sources = structuredClone(readSources());
  sources['guion/puzle.yaml'] = parseSource(chapter, 'guion/puzle.yaml', []);
  sources['juego.yaml'] = { ...(sources['juego.yaml'] as object), capitulos: ['puzle', 'saludos', 'respuestas'] };
  // Fuera lo que depende del guion real: así reescribirlo no rompe estos tests.
  for (const f of Object.keys(sources)) if (f.startsWith('guion/') && !/puzle|saludos|respuestas/.test(f)) delete sources[f];
  const rules = sources['juego.yaml'] as Record<string, object>;
  delete rules.colecciones;
  delete sources['caso.yaml'];
  rules.acompanante = (rules.acompanante as { lugar?: object }).lugar ?? rules.acompanante;
  rules.final = { ...rules.final, imagen: ['peluson'], si: [{ visitada: 'todas' }, { saludado: 'todos' }] };
  const people = sources['personajes.yaml'] as Record<string, Record<string, unknown>>;
  for (const p of Object.values(people)) delete p.estados;
  for (const [f, source] of Object.entries(sources)) {
    if (!f.startsWith('estancias/')) continue;
    for (const placed of (source as { muebles?: Record<string, { estados?: unknown }>[] }).muebles ?? []) for (const p of Object.values(placed)) delete p.estados;
  }
  sources['objetos.yaml'] = { galleta: { nombre: 'Galleta', descripcion: 'Rica.', lugar: [460, 438] } };
  // Las traducciones se prueban aparte.
  for (const f of Object.keys(sources)) if (f.startsWith('traducciones/')) delete sources[f];
  for (const [file, fn] of Object.entries(change)) sources[file] = fn(sources[file] as Record<string, unknown>);
  return compile(sources);
}
const problems = (...args: Parameters<typeof build>) => {
  try { build(...args); } catch (e) { return (e as Error).message; }
  return '';
};

it('`con` admite varios: vale cualquiera, y habla quien juega si no se dice otra cosa', () => {
  const scene = (extra = '') => `coge:\n  cuando: {coger: galleta}\n  hace: [{dar: galleta}]\ndonde_sea:\n  cuando: {usar: galleta, con: [zuco, banera]}\n  repite: true\n  dice: [Vale]\n${extra}`;
  const game = new Game(build(scene()));
  const found = (id: string) => game.storyFor('nora').on({ on: 'usar', id: 'galleta', with: id }).map((s) => [s.id, s.lines[0].who])[0];
  expect(found('zuco')).toEqual(['puzle.donde_sea', 'nora']);
  expect(found('banera')).toEqual(['puzle.donde_sea', 'nora']);
  expect(found('elisa')[0]).toBe('respuestas.no_sirve');
  // Una escena posterior sobra solo si están cubiertos todos sus destinatarios.
  const later = (ids: string) => problems(scene(`otra:\n  cuando: {usar: galleta, con: [${ids}]}\n  dice: [Hola]\n`));
  expect(later('zuco, banera')).toContain('no saldrá nunca');
  expect(later('zuco, elisa')).toBe('');
  expect(later('zuco, nadie')).toContain('«nadie»');
});

describe('un puzle escrito solo con datos', () => {
  const game = new Game(build(PUZZLE));

  it('se juega de principio a fin', () => {
    const s = start('nora', game);
    const talk = (id: string, using?: string) => go(s, { kind: 'character', id, using });
    const take = () => go(s, { kind: 'item', id: 'galleta' });

    // Sin permiso no se coge, y se puede volver a intentar.
    const first = take();
    expect(first.filter((e) => e.type === 'scene').map((e) => said([e], game))).toEqual([['Huele a canela.'], ['Mejor le pregunto a Elisa.']]);
    expect(said(take(), game)).toEqual(['Mejor le pregunto a Elisa.']);
    expect(s.state.inventory).toEqual([]);

    // Hablan varios y se reparte el papel de «yo» y «acompanante».
    const permission = talk('elisa').find((e) => e.type === 'scene')!;
    expect(permission.lines.map((l) => l.who)).toEqual(['elisa', 'nora', 'aleix']);
    const got = take();
    expect(said(got, game)).toEqual(['¡Mía!']);
    expect(got).toContainEqual({ type: 'gained', id: 'galleta' });
    expect(s.itemsInWorld).toEqual([]);

    // Usar algo donde no sirve tiene su respuesta, y no cuenta como saludo.
    const wrong = talk('roman', 'galleta');
    expect(wrong).toContainEqual({ type: 'used', id: 'galleta' });
    expect(said(wrong, game)).toEqual(['Mmm… Aquí esto no pega ni con cola.']);
    expect(s.state.talks.roman).toBeUndefined();
    expect(s.state.inventory).toEqual(['galleta']);
    expect(talk('zuco', 'galleta')).toContainEqual({ type: 'lost', id: 'galleta' });
    expect(s.state.inventory).toEqual([]);
    expect(said(talk('zuco'), game)).toEqual(['¡Guau!']);

    // La partida guardada recuerda el puzle.
    expect(parseState(JSON.parse(JSON.stringify(s.state)), game)).toEqual(s.state);
  });

  it('los muebles responden según el tipo, la estancia y el objeto que se use', () => {
    const s = start('nora', game);
    const { furniture } = s.world.map;
    const index = (type: string, room: string) => furniture.findIndex((f) => f.type === type && f.room === room);
    const plant = index('planta', 'bano');
    expect(s.furnitureReaction(plant)).toBe('new');
    expect(s.furnitureReaction(index('planta', 'comedor'))).toBeUndefined();
    expect(said(go(s, { kind: 'furniture', index: plant }), game)).toEqual(['Es de plástico.']);
    expect(s.world.roomAt(s.state.pos)?.id).toBe('bano');
    expect(s.furnitureReaction(plant)).toBeUndefined();

    // Con un objeto en la mano responden todos, menos lo que se pisa y lo de fuera de alcance.
    s.state.inventory.push('galleta');
    expect(s.furnitureReaction(index('billar', 'sala_juegos'), 'galleta')).toBe('new');
    expect(s.furnitureReaction(index('alfombrilla', 'bano'), 'galleta')).toBeUndefined();
    expect(s.furnitureReaction(furniture.findIndex((f) => !f.room), 'galleta')).toBeUndefined();
    expect(said(go(s, { kind: 'furniture', index: index('banera', 'bano'), using: 'galleta' }), game)).toEqual(['¡Al agua!']);
  });

  it('olvida lo que ya no existe en el guion', () => {
    const s = start('nora', game);
    const state = parseState({ ...s.state, seen: ['puzle.zuco_come', 'puzle.borrada'], flags: ['permiso', 'antigua'] }, game)!;
    expect(state.seen).toEqual(['puzle.zuco_come']);
    expect(state.flags).toEqual(['permiso']);
  });
});

describe('cosas que cambian durante la partida', () => {
  const chapter = `
aparta:
  cuando: {usar: galleta, con: zuco}
  dice: [Ñam]
  hace: [{quitar: galleta}, {marcar: lejos}]
celebra:
  cuando: {hablar: elisa}
  si: [{alguna: [{coleccion: [bolas, 2]}, {tiene: regalo}]}]
  dice: [Qué bien]
todas:
  cuando: {hablar: elisa}
  si: [{coleccion: bolas}]
  dice: [Están todas]
completa:
  cuando: {reunir: bolas}
  dice: [No falta ninguna]
primera:
  cuando: {reunir: [bolas, 1]}
  dice: [Una bola]
`;
  const lejos = [{ marca: 'lejos' }];
  const change = {
    'juego.yaml': (j: object) => ({ ...j, colecciones: { bolas: 'Bolas' } }),
    'personajes.yaml': (p: Record<string, object>) => ({ ...p, zuco: { ...p.zuco, estados: [{ si: lejos, lugar: [470, 468], mira: 'arriba' }] }, siro: { ...p.siro, estados: [{ si: lejos, oculto: true }] } }),
    'objetos.yaml': (o: object) => ({
      ...o,
      regalo: { nombre: 'Regalo', descripcion: 'x', estados: [{ si: lejos, lugar: [402, 466] }] },
      bola: { nombre: 'Bola', descripcion: 'x', coleccion: 'bolas', lugares: [[430, 470], [180, 300], [330, 176]] },
    }),
    'estancias/bano.yaml': (r: Record<string, unknown>) => ({ ...r, muebles: [...r.muebles as object[], { barril: { lugar: [112, 440], estados: [{ si: lejos, dibujo: 'planta' }] } }] }),
  };
  const game = new Game(build(chapter, change as never));
  const zuco = (s: ReturnType<typeof start>) => s.world.characters.find((c) => c.id === 'zuco')!;

  it('personajes, objetos y muebles cambian a la vez, y la partida guardada lo recuerda', () => {
    const s = start('nora', game);
    const basket = s.world.map.furniture.findIndex((f) => f.type === 'barril' && f.room === 'bano');
    expect(s.itemsInWorld.map((i) => i.id)).not.toContain('regalo');
    go(s, { kind: 'item', id: 'galleta' });
    const before = s.world;
    const events = go(s, { kind: 'character', id: 'zuco', using: 'galleta' });
    expect(events).toContainEqual({ type: 'changed' });
    expect(s.world).not.toBe(before);
    expect(zuco(s)).toMatchObject({ x: 470, y: 468, facing: 'up' });
    expect(s.world.isFree({ x: 470, y: 468 })).toBe(false);
    expect(s.world.characters.map((c) => c.id)).not.toContain('siro');
    expect(s.itemsInWorld.map((i) => i.id)).toContain('regalo');
    expect(s.world.map.furniture[basket]).toMatchObject({ type: 'barril', look: 'planta' });

    const state = parseState(JSON.parse(JSON.stringify(s.state)), game)!;
    expect(state).toEqual(s.state);
    expect(zuco({ world: game.worldFor(state) } as never)).toMatchObject({ x: 470 });
    // Lo que no cambia nada no rehace el escenario.
    expect(go(s, { kind: 'floor', x: 440, y: 470 })).not.toContainEqual({ type: 'changed' });
  });

  it('si algo se pone donde está el protagonista, se aparta y sigue su camino', () => {
    const s = start('nora', game);
    s.state.pos = { x: 470, y: 466 };
    Object.assign(s.position, s.state.pos);
    s.state.flags.push('lejos');
    s.state.visitedRooms = [];
    go(s, { kind: 'floor', x: 471, y: 466 });
    expect(s.world.isFree(s.state.pos)).toBe(true);
    expect(s.world.roomAt(s.state.pos)?.id).toBe('cocina');
    expect(s.position).toEqual(s.state.pos);
  });

  it('las colecciones se cuentan aparte del inventario', () => {
    const s = start('nora', game);
    expect(said(go(s, { kind: 'item', id: 'bola_1' }), game)).toEqual(['Una bola']);
    expect(said(go(s, { kind: 'item', id: 'bola_2' }), game)).toBeUndefined();
    go(s, { kind: 'item', id: 'galleta' });
    expect(usable(game, s.state)).toEqual(['galleta']);
    expect(progress(game, s.state).collections).toEqual([{ id: 'bolas', icon: 'bola', done: 2, total: 3 }]);
    expect(said(go(s, { kind: 'character', id: 'elisa' }), game)).toEqual(['Qué bien']);
    expect(said(go(s, { kind: 'character', id: 'elisa' }), game)).not.toEqual(['Están todas']);
    // Al coger la última sale la escena de `reunir`, y ninguna antes.
    expect(s.state.seen).not.toContain('puzle.completa');
    expect(said(go(s, { kind: 'item', id: 'bola_3' }), game)).toEqual(['No falta ninguna']);
    expect(said(go(s, { kind: 'character', id: 'elisa' }), game)).toEqual(['Están todas']);
  });

  it.each([
    ['estado sin condición', { 'personajes.yaml': (p: Record<string, object>) => ({ ...p, zuco: { ...p.zuco, estados: [{ lugar: [1, 1] }] } }) }, 'zuco › estados › 1: falta «si»'],
    ['estado que no cambia nada', { 'personajes.yaml': (p: Record<string, object>) => ({ ...p, zuco: { ...p.zuco, estados: [{ si: lejos }] } }) }, 'no cambia nada'],
    ['dirección que no existe', { 'personajes.yaml': (p: Record<string, object>) => ({ ...p, zuco: { ...p.zuco, estados: [{ si: lejos, mira: 'norte' }] } }) }, 'no existe la dirección «norte»'],
    ['marca de un estado que nadie pone', { 'personajes.yaml': (p: Record<string, object>) => ({ ...p, zuco: { ...p.zuco, estados: [{ si: [{ marca: 'magia' }], oculto: true }] } }) }, 'ninguna escena hace {marcar: magia}'],
    ['mueble con un dibujo que no existe', { 'estancias/bano.yaml': (r: object) => ({ ...r, muebles: [{ banera: { lugar: [70, 470], estados: [{ si: lejos, dibujo: 'jacuzzi' }] } }] }) }, 'no existe el dibujo «jacuzzi»'],
    ['mueble que cambia demasiado deprisa', { 'mobiliario.yaml': (m: object) => ({ ...m, banera_vacia: { base: ['rect', 48, 22], al_cambiar: { ritmo: 60 } } }) }, 'al_cambiar › ritmo: se esperaba un número de dibujos por segundo'],
    ['colección vacía', { 'juego.yaml': (j: object) => ({ ...j, colecciones: { bolas: 'Bolas', cromos: 'Cromos' } }) }, 'ningún objeto es de la colección «cromos»'],
  ])('%s', (_, more, message) => expect(problems(chapter, { ...change, ...more } as never)).toContain(message));

  it('pedir más de los que hay en una colección', () => {
    expect(problems(chapter.replace('[bolas, 2]', '[bolas, 9]'), change as never)).toContain('entre 1 y 3');
  });

  it('una escena de `reunir` con más de los que hay', () => {
    expect(problems(chapter.replace('[bolas, 1]', '[bolas, 9]'), change as never)).toContain('entre 1 y 3');
  });

  it('la partida que juega sola vuelve a una estancia ya visitada si allí pasa algo nuevo', () => {
    const party = `${chapter}\nfiesta:\n  cuando: {entrar: comedor}\n  si: [{marca: lejos}, {visitada: todas}]\n  dice: [A comer]\n  hace: [{marcar: fin}]\n`;
    const final = { ...change, 'juego.yaml': (j: Record<string, object>) => ({ ...j, colecciones: { bolas: 'Bolas' }, final: { ...j.final, si: [{ marca: 'fin' }] } }) };
    expect(explore(new Game(build(party, final as never)), 4, 4).join()).not.toContain('atascada');
  });

  it('la partida que juega sola descubre un callejón sin salida', () => {
    const ending = (si: object[]) => ({ ...change, 'juego.yaml': (j: Record<string, object>) => ({ ...j, colecciones: { bolas: 'Bolas' }, final: { ...j.final, si } }) }) as never;
    expect(explore(new Game(build(chapter, ending([{ marca: 'lejos' }]))), 2, 2).join()).not.toContain('atascada');
    // Si Elisa se come la galleta, Zuco se queda sin ella.
    const trap = `${chapter}\nladrona:\n  cuando: {usar: galleta, con: elisa}\n  dice: [Gracias]\n  hace: [{quitar: galleta}]\n`;
    expect(explore(new Game(build(trap, ending([{ marca: 'lejos' }]))), 12, 12).join()).toContain('usar galleta con elisa');
  });
});

describe('errores en los datos', () => {
  const scene = (body: string) => `prueba:\n  cuando: {hablar: elisa}\n${body}`;

  it.each([
    ['personaje que no existe', 'prueba:\n  cuando: {hablar: elixa}\n  dice: [Hola]', 'guion/puzle.yaml › prueba › cuando › hablar: no existe el personaje «elixa»'],
    ['objeto que no existe', scene('  si: [{tiene: galeta}]\n  dice: [Hola]'), 'no existe el objeto «galeta»'],
    ['condición mal escrita', scene('  si: [{lleva: galleta}]\n  dice: [Hola]'), 'no existe la condición «lleva»'],
    ['cara que no existe', scene('  dice: [{cara: enfadado}, Hola]'), 'no existe la cara «enfadado»'],
    ['cara sin frase', scene('  dice: [Hola, {cara: riendo}]'), 'falta la frase que se dice con ella'],
    ['efecto mal escrito', scene('  hace: [{regalar: galleta}]'), 'no existe el efecto «regalar»'],
    ['campo mal escrito', scene('  dise: [Hola]'), '«dise» no se reconoce'],
    ['marca que nadie pone', scene('  si: [{marca: magia}]\n  dice: [Hola]'), 'ninguna escena hace {marcar: magia}'],
    ['escena vacía', scene('  repite: false'), 'no dice ni hace nada'],
    ['frase con dos puntos sin comillas', scene('  dice:\n    - Ojo: quema'), 'ponla entera entre comillas'],
    ['frase demasiado larga', scene(`  dice: [${'a'.repeat(141)}]`), 'el máximo es 140'],
    ['hueco de texto que no existe', scene('  dice: ["Hola, {nombre}"]'), '«{nombre}» no existe'],
    ['protagonista por su nombre', scene('  si: [{saludado: aleix}]\n  dice: [Hola]'), 'Usa «acompanante»'],
    ['mueble que no existe', 'prueba:\n  cuando: {tocar: nevara}\n  dice: [Hola]', 'no existe el mueble «nevara»'],
    ['mueble que no está ahí', 'prueba:\n  cuando: {tocar: nevera, en: bano}\n  dice: [Hola]', 'en «bano» no hay ningún mueble «nevera»'],
    ['usar con algo que no existe', 'prueba:\n  cuando: {usar: galleta, con: nadie}\n  dice: [Hola]', 'mueble «nadie»'],
    ['respuesta general por delante de una concreta', 'uno:\n  cuando: {usar: cualquiera}\n  repite: true\n  dice: [No]\ndos:\n  cuando: {usar: galleta, con: zuco}\n  dice: [Sí]', '«puzle.uno» va antes'],
    ['pistas sin repetir', scene('  pistas: [Hola]\n  dice: [Adiós]'), 'solo en una escena con «dice»'],
    ['donde sin pistas', scene('  donde: cocina\n  dice: [Adiós]'), 'solo sirve junto a «pistas»'],
    ['llamar a quien no lleva walkie', 'prueba:\n  cuando: {llamar: elisa}\n  dice: [Hola]', 'solo se puede llamar a «acompanante»'],
    ['escena que nunca saldría', `uno:\n  cuando: {hablar: elisa}\n  repite: true\n  dice: [Hola]\ndos:\n  cuando: {hablar: elisa}\n  dice: [Adiós]`, '«puzle.uno» va antes'],
  ])('%s', (_, chapter, message) => expect(problems(chapter)).toContain(message));

  it('capítulo sin usar, objeto imposible y personaje sin nada que decir', () => {
    expect(problems(PUZZLE, { 'juego.yaml': (j) => ({ ...j, capitulos: ['saludos'] }) })).toContain('falta «puzle»');
    expect(problems(PUZZLE, { 'objetos.yaml': (o) => ({ ...o, pelota: { nombre: 'Pelota', descripcion: 'Bota.' } }) })).toContain('«pelota» no se puede conseguir');
    expect(problems(PUZZLE, { 'personajes.yaml': (p) => ({ ...p, vecino: { nombre: 'Vecino', lugar: [1, 1] } }) })).toContain('hablar con «vecino»');
  });

  it('nada que decir al usar mal un objeto', () => {
    expect(problems(PUZZLE, { 'juego.yaml': (j) => ({ ...j, capitulos: ['puzle', 'saludos'] }), 'guion/respuestas.yaml': () => ({}) })).toContain('falta en data/guion/ una escena {usar: cualquiera}');
  });

  it('traducciones: avisa de lo que falta, lo que sobra y los huecos perdidos', () => {
    const chapter = scene('  dice: ["Hola, {hero}"]');
    const withRow = (row: object) => ({ 'traducciones/x.yaml': () => [row] });
    const done = build(chapter, withRow({ es: 'Hola, {hero}', ca: 'Hola, {hero}!', en: 'Hi, {hero}' }));
    expect(done.texts.en['guion.puzle.prueba.1']).toBe('Hi, {hero}');
    expect(done.untranslated.some((u) => u.includes('Hola, {hero}'))).toBe(false);
    const half = build(chapter, withRow({ es: 'Hola, {hero}', ca: 'Hola, {hero}!' }));
    expect(half.untranslated).toContain('en: Hola, {hero}');
    expect(half.texts.en['guion.puzle.prueba.1']).toBe('Hola, {hero}');
    expect(problems(chapter, withRow({ es: 'Hola, {hero}', en: 'Hi' }))).toContain('los mismos huecos que el original: {hero}');
    expect(problems(chapter, withRow({ es: 'Frase antigua', en: 'Old line' }))).toContain('ya no se usa o ha cambiado');
  });

  it('mueble mal colocado', () => {
    expect(problems(PUZZLE, { 'estancias/bano.yaml': (r) => ({ ...r, muebles: [{ jacuzzi: [70, 470] }] }) })).toContain('no existe el mueble «jacuzzi»');
  });

  it('YAML mal escrito: dice el archivo y la línea', () => {
    const found: string[] = [];
    parseSource('uno:\n  dice: "sin cerrar\n', 'guion/x.yaml', found);
    expect(found[0]).toMatch(/^guion\/x\.yaml › línea \d/);
  });

  it('los cuenta todos de una vez', () => {
    expect(problems(scene('  si: [{lleva: x}]\n  hace: [{regalar: x}]'))).toContain('2 problemas');
  });
});
