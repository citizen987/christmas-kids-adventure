/** Pistas por niveles: quien pregunta dos veces por lo mismo recibe cada vez más ayuda. */
import type { GameState } from '../save/state.ts';
import type { Line, Scene } from './types.ts';

/** A partir de esta vez, además se señala el camino. */
const SHOW_WAY = 2;

/** Lo que toca decir ahora, apuntando que se ha dicho. Al cambiar de escena se empieza por lo más vago. */
export function nextLines(scene: Scene, state: GameState): Line[] {
  const { hints } = scene;
  if (!hints) return scene.lines;
  const given = state.hint?.id === scene.id ? state.hint.calls : 0;
  state.hint = { id: scene.id, calls: Math.min(given + 1, hints.length + 1) };
  return given < hints.length ? [hints[given]] : scene.lines;
}

/** Estancia que hay que señalar, si `scene` es lo que se diría ahora. */
export function placeToShow(scene: Scene | undefined, { hint }: GameState): string | undefined {
  return scene && hint?.id === scene.id && hint.calls >= SHOW_WAY ? scene.place : undefined;
}
