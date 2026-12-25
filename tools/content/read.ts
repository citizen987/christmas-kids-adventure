/** Lee los YAML de `data/`. No interpreta nada: eso lo hace `compile.ts`. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';
import { ContentError, type Problems } from './check.ts';

export const DATA = fileURLToPath(new URL('../../data/', import.meta.url));

/** Contenido de cada archivo, por su ruta dentro de `data/`. */
export type Sources = Record<string, unknown>;

export function parseSource(text: string, file: string, problems: Problems): unknown {
  const doc = parseDocument(text);
  for (const e of doc.errors) problems.push(`${file} › línea ${e.linePos?.[0].line ?? '?'}: no se entiende. Revisa sangría, comillas y dos puntos. (${e.message.split('\n')[0]})`);
  return doc.errors.length ? {} : doc.toJS();
}

export function files(): string[] {
  return (readdirSync(DATA, { recursive: true }) as string[]).filter((f) => f.endsWith('.yaml')).map((f) => f.replaceAll('\\', '/')).sort();
}

export function readSources(): Sources {
  const problems: Problems = [];
  const sources = Object.fromEntries(files().map((f) => [f, parseSource(readFileSync(DATA + f, 'utf8'), f, problems)]));
  if (problems.length) throw new ContentError(problems);
  return sources;
}
