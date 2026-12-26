/** Cómo se encuadra a uno, o a dos que hablan, en el hueco que deja libre la interfaz. */
import type { Point } from '../types.ts';
import type { Size } from './camera.ts';

/** `x` e `y`, la esquina de arriba a la izquierda. */
export interface Box { x: number; y: number; w: number; h: number }

/**
 * Centro del hueco para que se vean los dos. Si no caben, el primero sale entero y del otro lo que se pueda.
 * Si ni el primero cabe, manda su parte de arriba: la cara.
 */
export function framed(main: Box, room: Size, other: Box = main): Point {
  const axis = (from: number, to: number, otherFrom: number, otherTo: number, size: number) => {
    const low = Math.min(from, otherFrom);
    const high = Math.max(to, otherTo);
    const middle = (low + high) / 2;
    return high - low <= size ? middle : Math.min(from + size / 2, Math.max(to - size / 2, middle));
  };
  return {
    x: axis(main.x, main.x + main.w, other.x, other.x + other.w, room.w),
    y: axis(main.y, main.y + main.h, other.y, other.y + other.h, room.h),
  };
}
