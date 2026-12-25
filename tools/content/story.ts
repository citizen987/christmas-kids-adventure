/** Guion: un archivo por capítulo en `data/guion/`. Formato en `docs/escribir-el-guion.md`. */
import { CONDITIONS } from '../../src/logic/story/conditions.ts';
import { EFFECTS } from '../../src/logic/story/effects.ts';
import { COMPANION, HERO, type ArgKind, type Clause, type Line, type Scene, type StoryData, type Trigger, type TriggerKind } from '../../src/logic/story/types.ts';
import type { Node } from './check.ts';

/** Lo que cabe en la caja de diálogo del móvil, y lo que lee sin cansarse un niño de 7 años. */
const MAX_LINE = 140;
const TRIGGERS: Record<TriggerKind, ArgKind> = { hablar: 'personaje', coger: 'objeto', usar: 'objeto', entrar: 'estancia' };
const NAMES: Record<ArgKind, string> = { personaje: 'el personaje', objeto: 'el objeto', estancia: 'la estancia', escena: 'la escena', marca: 'la marca' };

export interface Known { characters: string[]; heroes: string[]; items: string[]; placedItems: string[]; rooms: string[] }

export function compileStory(chapters: [id: string, node: Node][], ending: Node, known: Known, texts: Record<string, string>): StoryData {
  const people = [...known.characters.filter((c) => !known.heroes.includes(c)), COMPANION];
  const sceneIds = chapters.flatMap(([chapter, node]) => Object.keys(node.fields()).map((id) => `${chapter}.${id}`));
  const marks = new Set<string>();
  const given = new Set(known.placedItems);
  /** Se revisan al final, cuando ya se sabe qué marca cada escena. */
  const readMarks: Node[] = [];

  const ref = (node: Node, kind: ArgKind, all?: string): string => {
    if (all && node.value === all) return all;
    if (kind === 'marca') return node.text();
    if (kind === 'personaje' && known.heroes.includes(node.value as string)) {
      node.fail(`«${node.value}» puede ser quien juega. Usa «${COMPANION}» para el otro niño`);
      return '';
    }
    const ids = { personaje: people, objeto: known.items, estancia: known.rooms, escena: sceneIds }[kind];
    return node.one(all ? [...ids, all] : ids, NAMES[kind]);
  };

  const condition = (node: Node, not = false): Clause[] => {
    const pair = node.pair();
    if (!pair) return [];
    const [op, arg] = pair;
    if (op === 'no' && !not) return condition(arg, true);
    if (!Object.hasOwn(CONDITIONS, op)) {
      node.fail(`no existe la condición «${op}». Hay: no, ${Object.keys(CONDITIONS).join(', ')}`);
      return [];
    }
    if (CONDITIONS[op].arg === 'marca') readMarks.push(arg);
    return [{ op, arg: ref(arg, CONDITIONS[op].arg, CONDITIONS[op].all), ...(not && { not }) }];
  };

  const effect = (node: Node): Clause[] => {
    const pair = node.pair();
    if (!pair) return [];
    const [op, arg] = pair;
    if (!Object.hasOwn(EFFECTS, op)) {
      node.fail(`no existe el efecto «${op}». Hay: ${Object.keys(EFFECTS).join(', ')}`);
      return [];
    }
    const id = ref(arg, EFFECTS[op].arg);
    if (op === 'marcar') marks.add(id);
    if (op === 'dar') given.add(id);
    return [{ op, arg: id }];
  };

  const trigger = (node: Node): Trigger => {
    const on = Object.keys(TRIGGERS).find((k) => typeof node.value === 'object' && node.value !== null && k in node.value) as TriggerKind | undefined;
    if (!on) {
      node.fail('se esperaba {hablar: personaje}, {coger: objeto}, {usar: objeto, con: personaje u objeto} o {entrar: estancia}');
      return { on: 'hablar', id: '' };
    }
    const f = node.fields(on === 'usar' ? ['usar', 'con'] : [on]);
    const id = ref(f[on], TRIGGERS[on]);
    if (on !== 'usar') return { on, id };
    return { on, id, with: known.items.includes(f.con.value as string) ? f.con.text() : ref(f.con, 'personaje') };
  };

  /** `texto` lo dice quien se ha tocado, o el protagonista si no hay nadie; `personaje: texto`, ese personaje. */
  const line = (node: Node, speaker: string, key: string): Line => {
    let who = speaker;
    let text = node;
    if (typeof node.value !== 'string') {
      const pair = node.pair();
      if (pair && pair[0] !== HERO && !people.includes(pair[0])) {
        node.fail(`«${pair[0]}» no es un personaje. Si es parte de la frase, ponla entera entre comillas`);
      } else if (pair) [who, text] = pair;
    }
    const value = text === node && typeof node.value !== 'string' ? '' : text.text();
    if (value.length > MAX_LINE) text.fail(`tiene ${value.length} letras y el máximo es ${MAX_LINE}. Pártela en dos`);
    for (const [all, name] of value.matchAll(/\{([^}]*)\}/g)) if (name !== 'hero') text.fail(`«${all}» no existe. El nombre de quien juega es {hero}`);
    texts[key] = value;
    return { who, text: key };
  };

  const scenes = chapters.flatMap(([chapter, node]) => Object.entries(node.fields()).map(([name, scene]): [Scene, Node] => {
    const id = `${chapter}.${name}`;
    const f = scene.fields(['cuando', 'si', 'dice', 'hace', 'repite']);
    const on = trigger(f.cuando);
    const target = on.on === 'hablar' ? on.id : on.with;
    const speaker = target && people.includes(target) ? target : HERO;
    if (f.dice.missing && f.hace.missing) scene.fail('no dice ni hace nada');
    return [{
      id,
      trigger: on,
      when: f.si.list().flatMap((c) => condition(c)),
      lines: f.dice.list().map((l, i) => line(l, speaker, `guion.${id}.${i + 1}`)),
      effects: f.hace.list().flatMap(effect),
      repeat: f.repite.flag(),
    }, scene];
  }));

  // Lo que está detrás de una escena que siempre encaja no saldría nunca.
  const closed = new Map<string, string>();
  for (const [scene, node] of scenes) {
    const key = JSON.stringify(scene.trigger);
    const blocker = closed.get(key);
    if (blocker) node.fail(`no saldrá nunca, porque «${blocker}» va antes, se repite y no tiene condiciones`);
    else if (scene.repeat && scene.when.length === 0) closed.set(key, scene.id);
  }
  for (const id of people) {
    if (!closed.has(JSON.stringify({ on: 'hablar', id }))) ending.fail(`falta en data/guion/ una escena para hablar con «${id}» con «repite: true» y sin condiciones: es lo que dice cuando no hay nada nuevo`);
  }
  const end = ending.list().flatMap((c) => condition(c));
  if (end.length === 0) ending.fail('hace falta al menos una condición');
  for (const node of readMarks) if (!marks.has(node.value as string)) node.fail(`ninguna escena hace {marcar: ${node.value}}`);
  for (const id of known.items) if (!given.has(id)) ending.fail(`el objeto «${id}» no se puede conseguir: ponle «lugar» en objetos.yaml o dalo en una escena`);
  return { scenes: scenes.map(([scene]) => scene), ending: end };
}
