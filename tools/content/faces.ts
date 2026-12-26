/**
 * Caras que pide el guion y no están dibujadas para quien las pone. No va en `compile.ts` porque los scripts
 * de dibujo también lo usan: si fallara ahí, no se podría dibujar la que falta.
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COMPANION, FACES, HERO, type Scene } from '../../src/logic/story/types.ts';
import type { Content } from '../../src/logic/types.ts';

const PORTRAITS = fileURLToPath(new URL('../../assets/graficos/retrato/', import.meta.url));

const portraits = (): string[] => readdirSync(PORTRAITS).map((f) => f.replace('.png', ''));
const isFace = (id: string) => FACES.some((face) => id.endsWith(`_${face}`));

/** Sin las de siempre ni los aspectos (`peluson_peinado`): solo expresiones. */
export const drawnFaces = (): string[] => portraits().filter(isFace);

/** Condiciones que se cumplen seguro en una escena: las suyas y las de las escenas que ponen las marcas que pide. */
function certain(scene: Scene, scenes: Scene[], seen: string[] = []): Set<string> {
  const known = new Set(scene.when.map((c) => JSON.stringify(c)));
  for (const { op, arg, not } of scene.when) {
    if (op !== 'marca' || not || seen.includes(arg)) continue;
    const sources = scenes.filter((s) => s.effects.some((e) => e.op === 'marcar' && e.arg === arg)).map((s) => certain(s, scenes, [...seen, arg]));
    for (const c of sources[0] ?? []) if (c.includes('"marca"') && !c.includes('"not"') && sources.every((s) => s.has(c))) known.add(c);
  }
  return known;
}

/** Con qué aspecto se dice una escena: el del primer estado cuyas condiciones pide también ella, si tiene retrato propio. */
function lookIn(scene: Scene, who: string, { map, story }: Content, drawn: string[]): string {
  const asked = certain(scene, story.scenes);
  const state = map.characters.find((c) => c.id === who)?.states?.find((s) => s.when.every((c) => asked.has(JSON.stringify(c))));
  // «siro_dormido» es postura y expresión a la vez: como expresión ya cuenta
  return state?.look && drawn.includes(state.look) && !isFace(state.look) ? state.look : who;
}

/** Cada cara que usa el guion, `personaje_cara`, y la primera frase que la pide. */
export function usedFaces(content: Content): Map<string, string> {
  const used = new Map<string, string>();
  const drawn = portraits();
  for (const scene of content.story.scenes) for (const { who, face, text } of [...scene.lines, ...(scene.hints ?? [])]) {
    if (!face) continue;
    // Quien juega y el otro niño pueden ser cualquiera de los dos.
    for (const id of who === HERO || who === COMPANION ? content.heroes : [lookIn(scene, who, content, drawn)]) if (!used.has(`${id}_${face}`)) used.set(`${id}_${face}`, text);
  }
  return used;
}

export function missingFaces(content: Content, drawn = drawnFaces()): string[] {
  return [...usedFaces(content)].filter(([id]) => !drawn.includes(id)).map(([id, text]) => {
    const cut = id.lastIndexOf('_');
    return `«${id.slice(0, cut)}» no tiene dibujada la cara «${id.slice(cut + 1)}», que pide ${text}`;
  });
}
