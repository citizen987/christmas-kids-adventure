import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { TUNES } from '../../src/logic/sound/types.ts';
import { Node } from '../../tools/content/check.ts';
import { compileMusic } from '../../tools/content/music.ts';
import { readSources } from '../../tools/content/read.ts';
import { SoundReader } from '../../tools/content/sounds.ts';

const { music, sounds } = game.content;

/** Una pieza de prueba, a un pulso por segundo y dos pulsos por compás. */
function write(change: object = {}) {
  const problems: string[] = [];
  const piece = {
    volumen: 0.1, pulsos: 60, compas: 2, orden: ['a', 'b'], descanso: 3,
    partes: { a: [{ con: 'cajita', notas: '| do5 - mi5+sol5 - | - - la5 - |' }, { con: 'arpa', fuerza: 0.5, notas: '| do3 - - - |' }], b: [{ con: 'arpa', notas: '| re3 - - - |' }] },
    ...change,
  };
  const reader = new SoundReader(new Node(readSources()['sonidos.yaml'], 'sonidos.yaml', problems));
  const tunes = compileMusic(new Node({ menu: piece, casa: piece, fiesta: piece }, 'musica.yaml', problems), reader);
  return { tune: tunes.menu, said: problems.join('\n') };
}

describe('la partitura', () => {
  it('pone cada nota en su momento, repite las líneas cortas y encadena las partes', () => {
    const { tune, said } = write();
    expect(said).toBe('');
    expect(tune.notes.map((n) => [n.at, n.instrument])).toEqual([[0, 'cajita'], [0, 'arpa'], [1, 'cajita'], [1, 'cajita'], [2, 'arpa'], [3, 'cajita'], [4, 'arpa']]);
    expect(tune.length).toBe(4 + 2 + 3);
    expect(tune.notes[1].gain).toBe(0.5);
  });

  it.each([
    ['un compás cojo', { partes: { a: [{ con: 'cajita', notas: '| do5 - - |' }] }, orden: ['a'] }, 'el compás 1 tiene 3 huecos y deberían ser 4'],
    ['una nota de fuera de la escala', { partes: { a: [{ con: 'cajita', notas: '| fa5 - - - |' }] }, orden: ['a'] }, '«fa5» no vale'],
    ['una parte que no suena', { orden: ['a'] }, 'falta la parte «b»'],
    ['una línea que no encaja', { orden: ['a'], partes: { a: [{ con: 'cajita', notas: '| - - - - | - - - - | do5 - - - |' }, { con: 'arpa', notas: '| do3 - - - | do3 - - - |' }] } }, 'no caben un número justo de veces'],
    ['un instrumento sin notas', { orden: ['a'], partes: { a: [{ con: 'papel', notas: '| do5 - - - |' }] } }, 'no existe el instrumento que da notas «papel»'],
    ['una pieza que no existe', { luego: 'verbena' }, 'no existe la pieza «verbena»'],
    ['demasiado fuerte', { volumen: 0.8 }, 'la música va de fondo'],
  ])('avisa de %s', (_, change, message) => expect(write(change).said).toContain(message));
});

describe.each(TUNES)('la pieza %s', (id) => {
  const { notes, length, volume } = music[id];

  it('va en orden, cabe en su vuelta y descansa al final', () => {
    notes.slice(1).forEach((n, i) => expect(n.at).toBeGreaterThanOrEqual(notes[i].at));
    expect(length - notes.at(-1)!.at).toBeGreaterThan(3);
  });

  it('queda por debajo de las voces y los botones', () => {
    expect(volume).toBeLessThan(sounds.speech.volume);
    expect(volume).toBeLessThan(sounds.sounds.boton.volume);
  });
});
