/** Qué retrato sale en un diálogo. */
import type { Face } from '../story/types.ts';

/**
 * `look` es el aspecto que tiene ahora (`peluson_peinado`). Manda la expresión; si no está dibujada con ese
 * aspecto, sale con el de siempre. Un aspecto sin retrato propio (sentado, con la pelota…) no cambia la cara.
 */
export function portraitOf(character: string, exists: (id: string) => boolean, face?: Face, look = character): string {
  const wanted = face ? [`${look}_${face}`, `${character}_${face}`, look] : [look];
  return wanted.find(exists) ?? character;
}
