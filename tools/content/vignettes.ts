/** Viñetas que pide la hoja del caso y no están dibujadas. No va en `compile.ts` por lo mismo que `faces.ts`. */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Content } from '../../src/logic/types.ts';

const FOLDER = fileURLToPath(new URL('../../assets/graficos/vineta/', import.meta.url));

export const drawnVignettes = (): string[] => readdirSync(FOLDER).map((f) => f.replace('.png', ''));

/** Cada viñeta y de qué objeto es. */
export const usedVignettes = ({ casefile }: Content): Map<string, string> =>
  new Map((casefile?.entries ?? []).flatMap(({ item, art, looks, freeArt }) => [art, ...looks.map((l) => l.art), freeArt].map((id) => [id, item] as const)));

export const missingVignettes = (content: Content, drawn = drawnVignettes()): string[] =>
  [...usedVignettes(content)].filter(([id]) => !drawn.includes(id)).map(([id, item]) => `«${id}», en caso.yaml › objetos › ${item}`);
