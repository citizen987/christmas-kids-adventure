/** La carta de los regalos, con el guion real. */
import { describe, expect, it } from 'vitest';
import { frames } from 'virtual:atlas';
import { game } from '../../src/content.ts';
import { newState, progress } from '../../src/logic/save/state.ts';
import { readLetter } from '../../src/logic/story/letter.ts';

const status = (change: object) => Object.fromEntries(readLetter(game, { ...newState(game, 'nora', ''), ...change }).map((l) => [l.item, l.status]));

describe('carta de los regalos', () => {
  it('están todos los regalos, con un dibujo que existe', () => {
    expect(game.content.letter.map((l) => l.item).sort()).toEqual([...game.content.collections.find((c) => c.id === 'regalos')!.items].sort());
    for (const { art } of game.content.letter) expect(frames).toHaveProperty([art]);
  });

  it('al empezar no se sabe nada, y ni siquiera se cuenta', () => {
    expect(new Set(Object.values(status({})))).toEqual(new Set(['unknown']));
    expect(progress(game, newState(game, 'nora', '')).collections).toEqual([]);
  });

  it('se apunta al verlo con quien lo guarda, o si se libera sin haberlo visto', () => {
    expect(status({ seen: ['regalo_rojo.zuco_sentado'] })).toMatchObject({ regalo_rojo: 'seen', regalo_azul: 'unknown' });
    expect(status({ flags: ['siro_se_despierta'] })).toMatchObject({ regalo_azul: 'seen' });
    expect(status({ seen: ['regalo_dorado.mira_muneco'] })).toMatchObject({ regalo_dorado: 'seen' });
    expect(progress(game, { ...newState(game, 'nora', ''), seen: ['regalo_morado.mira_banera'] }).collections).toMatchObject([{ id: 'regalos', done: 0, total: 4 }]);
  });

  it('un regalo recogido sigue a salvo aunque ya no se lleve encima', () => {
    expect(status({ taken: ['regalo_morado'], inventory: [] })).toMatchObject({ regalo_morado: 'found' });
  });
});
