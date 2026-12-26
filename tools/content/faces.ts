/**
 * Caras que pide el guion y no están dibujadas para quien las pone. No va en `compile.ts` porque los scripts
 * de dibujo también lo usan: si fallara ahí, no se podría dibujar la que falta.
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANION, HERO } from '../../src/logic/story/types.ts';
import type { Content } from '../../src/logic/types.ts';

const PORTRAITS = fileURLToPath(new URL('../../assets/graficos/retrato/', import.meta.url));

export const drawnFaces = (): string[] => readdirSync(PORTRAITS).filter((f) => f.includes('_')).map((f) => f.replace('.png', ''));

/** Cada cara que usa el guion, `personaje_cara`, y la primera frase que la pide. */
export function usedFaces({ story, heroes }: Content): Map<string, string> {
  const used = new Map<string, string>();
  for (const { who, face, text } of story.scenes.flatMap((s) => [...s.lines, ...(s.hints ?? [])])) {
    if (!face) continue;
    // Quien juega y el otro niño pueden ser cualquiera de los dos.
    for (const id of who === HERO || who === COMPANION ? heroes : [who]) if (!used.has(`${id}_${face}`)) used.set(`${id}_${face}`, text);
  }
  return used;
}

export function missingFaces(content: Content, drawn = drawnFaces()): string[] {
  return [...usedFaces(content)].filter(([id]) => !drawn.includes(id)).map(([id, text]) => {
    const cut = id.lastIndexOf('_');
    return `«${id.slice(0, cut)}» no tiene dibujada la cara «${id.slice(cut + 1)}», que pide ${text}`;
  });
}
