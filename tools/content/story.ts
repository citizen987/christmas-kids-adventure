/** Guion: un archivo por capítulo en `data/guion/`. Formato en `docs/escribir-el-guion.md`. */
import { CONDITIONS } from '../../src/logic/story/conditions.ts';
import { EFFECTS } from '../../src/logic/story/effects.ts';
import { ANY, COMPANION, HERO, type ArgKind, type Clause, type Line, type Scene, type StoryData, type Trigger, type TriggerKind } from '../../src/logic/story/types.ts';
import { matches } from '../../src/logic/story/matches.ts';
import type { FurniturePlacement } from '../../src/logic/types.ts';
import type { Node } from './check.ts';

/** Lo que cabe en la caja de diálogo del móvil, y lo que lee sin cansarse un niño de 7 años. */
export const MAX_LINE = 140;
const TRIGGERS: Record<TriggerKind, ArgKind> = { hablar: 'personaje', coger: 'objeto', usar: 'objeto', entrar: 'estancia', tocar: 'mueble' };
const NAMES: Record<ArgKind, string> = { personaje: 'el personaje', objeto: 'el objeto', estancia: 'la estancia', escena: 'la escena', marca: 'la marca', mueble: 'el mueble' };

export interface Known { characters: string[]; heroes: string[]; items: string[]; placedItems: string[]; rooms: string[]; furniture: FurniturePlacement[] }

export function compileStory(chapters: [id: string, node: Node][], ending: Node, known: Known, texts: Record<string, string>): StoryData {
  const people = [...known.characters.filter((c) => !known.heroes.includes(c)), COMPANION];
  /** Los que están en alguna estancia: a los de alrededor no se llega. */
  const reachable = known.furniture.filter((f) => f.room);
  const furniture = [...new Set(reachable.map((f) => f.type))];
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
    const ids = { personaje: people, objeto: known.items, estancia: known.rooms, escena: sceneIds, mueble: furniture }[kind];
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
      node.fail('se esperaba {hablar: personaje}, {coger: objeto}, {tocar: mueble}, {usar: objeto, con: personaje, objeto o mueble} o {entrar: estancia}');
      return { on: 'hablar', id: '' };
    }
    const f = node.fields({ usar: ['usar', 'con', 'en'], tocar: ['tocar', 'en'] }[on as string] ?? [on]);
    const id = ref(f[on], TRIGGERS[on], on === 'usar' ? ANY : undefined);
    const result: Trigger = { on, id };
    if (!f.con.missing) {
      const kinds = [people, known.items, furniture].filter((list) => list.includes(f.con.value as string));
      if (kinds.length > 1) f.con.fail(`«${f.con.value}» es a la vez un objeto y un mueble. Cambia el nombre de uno`);
      result.with = known.heroes.includes(f.con.value as string) ? ref(f.con, 'personaje') : f.con.one([...people, ...known.items, ...furniture], 'el personaje, objeto o mueble');
    }
    if (!f.en.missing) {
      const type = on === 'tocar' ? id : result.with;
      result.room = ref(f.en, 'estancia');
      if (!reachable.some((p) => p.type === type && p.room === result.room)) f.en.fail(`en «${result.room}» no hay ningún mueble «${type}»`);
    }
    return result;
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
  const closed: Scene[] = [];
  const blockerOf = (t: Trigger) => closed.find((s) => matches(s.trigger, t));
  for (const [scene, node] of scenes) {
    const blocker = blockerOf(scene.trigger);
    if (blocker) node.fail(`no saldrá nunca, porque «${blocker.id}» va antes, se repite y no tiene condiciones`);
    else if (scene.repeat && scene.when.length === 0) closed.push(scene);
  }
  for (const id of people) {
    if (!blockerOf({ on: 'hablar', id })) ending.fail(`falta en data/guion/ una escena para hablar con «${id}» con «repite: true» y sin condiciones: es lo que dice cuando no hay nada nuevo`);
  }
  if (known.items.length && !blockerOf({ on: 'usar', id: ANY })) ending.fail(`falta en data/guion/ una escena {usar: ${ANY}} con «repite: true» y sin condiciones: es lo que se dice cuando un objeto no sirve`);
  const end = ending.list().flatMap((c) => condition(c));
  if (end.length === 0) ending.fail('hace falta al menos una condición');
  for (const node of readMarks) if (!marks.has(node.value as string)) node.fail(`ninguna escena hace {marcar: ${node.value}}`);
  for (const id of known.items) if (!given.has(id)) ending.fail(`el objeto «${id}» no se puede conseguir: ponle «lugar» en objetos.yaml o dalo en una escena`);
  return { scenes: scenes.map(([scene]) => scene), ending: end };
}
