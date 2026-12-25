import { expect, it } from 'vitest';
import { Stroll } from '../../src/logic/world/stroll.ts';

const HOME = { x: 100, y: 100 };
/** Siempre la misma serie, para que la prueba no dependa de la suerte. */
const fixed = () => { let n = 7; return () => (n = (n * 48271) % 2147483647) / 2147483647; };
const far = ({ x, y }: { x: number; y: number }) => Math.hypot(x - HOME.x, y - HOME.y);

it('pasea sin alejarse más de la cuenta, con descansos', () => {
  const stroll = new Stroll(HOME, 20, () => true, fixed());
  let [moving, still, furthest] = [0, 0, 0];
  for (let i = 0; i < 1200; i++) {
    if (stroll.update(0.05, false)) moving++; else still++;
    furthest = Math.max(furthest, far(stroll.at));
  }
  expect(furthest).toBeGreaterThan(8);
  expect(furthest).toBeLessThanOrEqual(20.01);
  expect(moving).toBeGreaterThan(100);
  expect(still).toBeGreaterThan(100);
});

it('vuelve a su sitio cuando se acerca alguien, y no se mueve de allí', () => {
  const stroll = new Stroll(HOME, 20, () => true, fixed());
  while (far(stroll.at) < 6) stroll.update(0.05, false);
  for (let i = 0; i < 12; i++) stroll.update(0.05, true);
  expect(stroll.at).toEqual(HOME);
  for (let i = 0; i < 400; i++) expect(stroll.update(0.05, true)).toBeUndefined();
});

it('no va a donde no puede', () => {
  const stroll = new Stroll(HOME, 20, () => false, fixed());
  for (let i = 0; i < 400; i++) stroll.update(0.05, false);
  expect(stroll.at).toEqual(HOME);
});
