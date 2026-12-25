/** El sistema de escenas, con un guion inventado sobre el escenario real. */
import { describe, expect, it } from 'vitest';
import { compile } from '../../tools/content/compile.ts';
import { parseSource, readSources } from '../../tools/content/read.ts';
import { Game } from '../../src/logic/game.ts';
import { parseState } from '../../src/logic/save/parse.ts';
import { go, said, start } from './ayudas.ts';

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
  delete sources['guion/muebles.yaml'];
  // Las traducciones se prueban aparte.
  for (const f of Object.keys(sources)) if (f.startsWith('traducciones/')) delete sources[f];
  for (const [file, fn] of Object.entries(change)) sources[file] = fn(sources[file] as Record<string, unknown>);
  return compile(sources);
}
const problems = (...args: Parameters<typeof build>) => {
  try { build(...args); } catch (e) { return (e as Error).message; }
  return '';
};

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

describe('errores en los datos', () => {
  const scene = (body: string) => `prueba:\n  cuando: {hablar: elisa}\n${body}`;

  it.each([
    ['personaje que no existe', 'prueba:\n  cuando: {hablar: elixa}\n  dice: [Hola]', 'guion/puzle.yaml › prueba › cuando › hablar: no existe el personaje «elixa»'],
    ['objeto que no existe', scene('  si: [{tiene: galeta}]\n  dice: [Hola]'), 'no existe el objeto «galeta»'],
    ['condición mal escrita', scene('  si: [{lleva: galleta}]\n  dice: [Hola]'), 'no existe la condición «lleva»'],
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
