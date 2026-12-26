/** `npm run datos`: comprueba `data/` en un segundo, sin compilar el juego. */
import { compile } from './compile.ts';
import { missingFaces } from './faces.ts';
import { missingVignettes } from './vignettes.ts';

try {
  const content = compile();
  const { map, characters, items, story, sounds, texts, languages, untranslated } = content;
  const faces = missingFaces(content);
  if (faces.length) throw new Error(`Faltan retratos:\n${faces.map((f) => `  - ${f}`).join('\n')}`);
  const vignettes = missingVignettes(content);
  if (vignettes.length) throw new Error(`Faltan viñetas, que se dibujan en assets/scripts/vinetas.mjs:\n${vignettes.map((v) => `  - ${v}`).join('\n')}`);
  console.log(`data/ está bien: ${map.rooms.length} estancias, ${characters.length} personajes, ${items.length} objetos, ${story.scenes.length} escenas, ${Object.keys(sounds.sounds).length} sonidos y ${Object.keys(texts[languages[0].id]).length} textos en ${languages.length} idiomas.`);
  if (untranslated.length) console.log(`Falta traducir ${untranslated.length} textos (los tests no pasan hasta entonces):\n${untranslated.map((u) => `  - ${u}`).join('\n')}`);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
