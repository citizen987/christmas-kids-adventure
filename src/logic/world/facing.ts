/** Hacia dónde mira alguien. */
import type { Facing } from '../types.ts';

/** Lo que tiene que ganar un lado al otro para girarse. Sin este margen, quien mira a alguien que llega en diagonal no pararía de girar. */
const CLEARLY = 1.25;

/** Como `facingFor`, para quien ya mira hacia `current` y sigue a alguien con la vista. */
export function follow(current: Facing, dx: number, dy: number): Facing {
  const next = facingFor(dx, dy);
  const [across, along] = [Math.abs(dx), Math.abs(dy)];
  const sideways = current === 'left' || current === 'right';
  const stays = (sideways ? dx > 0 === (current === 'right') : dy > 0 === (current === 'down')) && Math.max(across, along) < Math.min(across, along) * CLEARLY;
  return stays ? current : next;
}

export function facingFor(dx: number, dy: number): Facing {
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy < 0 ? 'up' : 'down';
}
