/** `npm run datos`: comprueba `data/` en un segundo, sin compilar el juego. */
import { compile } from './compile.ts';

try {
  const { map, characters, items, story, texts } = compile();
  console.log(`data/ está bien: ${map.rooms.length} estancias, ${characters.length} personajes, ${items.length} objetos, ${story.scenes.length} escenas y ${Object.keys(texts).length} textos.`);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
