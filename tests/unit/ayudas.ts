import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect } from 'vitest';
import { game } from '../../src/content.ts';
import type { Game } from '../../src/logic/game.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session, type GameEvent, type Target } from '../../src/logic/session.ts';
import type { FurniturePlacement, Shape } from '../../src/logic/types.ts';
import type { Art } from '../../src/logic/world/cover.ts';

export const start = (hero = 'nora', g: Game = game) => new Session(g, newState(g, hero, ''));
export const center = ([kind, a, b, c, d]: Shape) => (kind === 'rect' ? { x: a + c / 2, y: b + d / 2 } : { x: a, y: b });

/** Toca algo y deja pasar el tiempo hasta llegar. */
export function go(session: Session, target: Target): GameEvent[] {
  session.tap(target);
  const events: GameEvent[] = [];
  for (let i = 0; i < 5000 && session.moving; i++) events.push(...session.update(1 / 60, 80));
  expect(session.moving).toBe(false);
  return events;
}

/** Textos de la primera conversación que haya entre los eventos. */
export const said = (events: GameEvent[], g: Game = game) => {
  const scene = events.find((e) => e.type === 'scene');
  return scene?.lines.map((l) => g.content.texts.es[l.text]);
};

/** Lo que mide el protagonista. */
export const TALL = 47;

const arts: Record<string, Art> = {};
/** El dibujo de verdad de un mueble. */
export const artOf = (f: FurniturePlacement): Art => arts[f.look ?? f.type] ??= (() => {
  const { width: w, height: h, data } = PNG.sync.read(readFileSync(`assets/graficos/mueble/${f.look ?? f.type}.png`));
  return { w, h, painted: (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0 };
})();
