/** Qué cara sale en los diálogos, con los retratos y el guion de verdad. */
import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { portraitOf } from '../../src/logic/view/portrait.ts';
import { go, start } from './ayudas.ts';

const drawn = new Set(readdirSync('assets/graficos/retrato').map((f) => f.replace('.png', '')));
const exists = (id: string) => drawn.has(id);

it('manda la expresión, luego el aspecto, y si no hay nada, la cara de siempre', () => {
  expect(portraitOf('elisa', exists)).toBe('elisa');
  expect(portraitOf('elisa', exists, 'riendo', 'elisa_sentado')).toBe('elisa_riendo');
  expect(portraitOf('elisa', exists, undefined, 'elisa_sentado')).toBe('elisa');
  expect(portraitOf('peluson', exists, undefined, 'peluson_peinado')).toBe('peluson_peinado');
  expect(portraitOf('peluson', exists, 'contento', 'peluson_peinado')).toBe('peluson_peinado_contento');
  // Le lanzan la pelota mientras duerme: se despierta contento
  expect(portraitOf('siro', exists, 'contento', 'siro_dormido')).toBe('siro_contento');
});

it('el Pelusón abre su regalo despeinado y desde la conversación siguiente sale peinado', () => {
  const session = start();
  session.state.flags.push('invitado');
  session.state.inventory.push('paquete');
  // Con todos ya en la mesa
  session.world = session.game.worldFor(session.state);
  const talk = (using?: string) => go(session, { kind: 'character', id: 'peluson', using })
    .flatMap((e) => (e.type === 'scene' ? e.lines : [])).filter((l) => l.who === 'peluson').map((l) => portraitOf(l.who, exists, l.face, l.look));
  const opening = talk('paquete');
  expect(opening).toContain('peluson_contento');
  expect(opening.join()).not.toContain('peinado');
  const after = talk();
  expect(after.length).toBeGreaterThan(0);
  expect(after.every((p) => p.startsWith('peluson_peinado'))).toBe(true);
});
