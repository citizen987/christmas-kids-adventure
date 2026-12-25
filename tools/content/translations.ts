/**
 * Traducciones: `data/traducciones/`. Cada entrada lleva el texto original al lado, así que
 * si el original cambia se nota: su traducción sobra y al nuevo le falta la suya.
 */
import type { Node } from './check.ts';
import { MAX_LINE } from './story.ts';

type Texts = Record<string, string>;
const holes = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort().join();

/** Todos los textos en cada idioma, y los que faltan. Lo que falta sale en el idioma original. */
export function compileTranslations(files: Node[], original: Texts, languages: string[]): { texts: Record<string, Texts>; missing: string[] } {
  const [source, ...others] = languages;
  const lines = new Set(Object.entries(original).filter(([key]) => key.startsWith('guion.')).map(([, text]) => text));
  const known = new Set(Object.values(original));
  const table = new Map<string, Texts>();
  for (const node of files.flatMap((f) => f.list())) {
    const entry = node.fields(languages);
    const from = entry[source].text();
    if (!known.has(from)) node.fail(`«${from}» ya no se usa o ha cambiado. Actualiza o borra esta traducción`);
    if (table.has(from)) node.fail(`«${from}» ya está traducido en otro sitio`);
    const row: Texts = {};
    for (const language of others) {
      if (entry[language].missing) continue;
      row[language] = entry[language].text();
      if (holes(row[language]) !== holes(from)) entry[language].fail(`tiene que llevar los mismos huecos que el original: ${holes(from) || 'ninguno'}`);
      if (lines.has(from) && row[language].length > MAX_LINE) entry[language].fail(`tiene ${row[language].length} letras y el máximo es ${MAX_LINE}`);
    }
    table.set(from, row);
  }
  const missing = new Set<string>();
  const texts = Object.fromEntries(others.map((language) => [language, Object.fromEntries(Object.entries(original).map(([key, text]) => {
    const translated = table.get(text)?.[language];
    // Los nombres propios no se traducen.
    if (translated === undefined && !key.startsWith('char.')) missing.add(`${language}: ${text}`);
    return [key, translated ?? text];
  }))]));
  return { texts: { [source]: original, ...texts }, missing: [...missing] };
}
