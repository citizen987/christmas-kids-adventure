/** Guion: un archivo por capítulo en `data/guion/`. Formato en `docs/escribir-el-guion.md`. */
import { ANY, HERO, type ArgKind, type Line, type Scene, type StoryData, type Trigger, type TriggerKind } from '../../src/logic/story/types.ts';
import { matches } from '../../src/logic/story/matches.ts';
import type { Node } from './check.ts';
import type { ClauseReader } from './clauses.ts';

/** Lo que cabe en la caja de diálogo del móvil, y lo que lee sin cansarse un niño de 7 años. */
export const MAX_LINE = 140;
const TRIGGERS: Record<TriggerKind, ArgKind> = { hablar: 'personaje', coger: 'objeto', usar: 'objeto', entrar: 'estancia', tocar: 'mueble' };

export function compileStory(chapters: [id: string, node: Node][], ending: Node, clauses: ClauseReader, texts: Record<string, string>): StoryData {
  const { known, people, furniture } = clauses;

  const trigger = (node: Node): Trigger => {
    const on = Object.keys(TRIGGERS).find((k) => typeof node.value === 'object' && node.value !== null && k in node.value) as TriggerKind | undefined;
    if (!on) {
      node.fail('se esperaba {hablar: personaje}, {coger: objeto}, {tocar: mueble}, {usar: objeto, con: personaje, objeto o mueble} o {entrar: estancia}');
      return { on: 'hablar', id: '' };
    }
    const f = node.fields({ usar: ['usar', 'con', 'en'], tocar: ['tocar', 'en'] }[on as string] ?? [on]);
    const id = clauses.ref(f[on], TRIGGERS[on], on === 'usar' ? ANY : undefined);
    const result: Trigger = { on, id };
    if (!f.con.missing) {
      const kinds = [people, known.items, furniture].filter((list) => list.includes(f.con.value as string));
      if (kinds.length > 1) f.con.fail(`«${f.con.value}» es a la vez un objeto y un mueble. Cambia el nombre de uno`);
      result.with = known.heroes.includes(f.con.value as string) ? clauses.ref(f.con, 'personaje') : f.con.one([...people, ...known.items, ...furniture], 'el personaje, objeto o mueble');
    }
    if (!f.en.missing) {
      const type = on === 'tocar' ? id : result.with;
      result.room = clauses.ref(f.en, 'estancia');
      if (!known.furniture.some((p) => p.type === type && p.room === result.room)) f.en.fail(`en «${result.room}» no hay ningún mueble «${type}»`);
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
      when: clauses.conditions(f.si),
      lines: f.dice.list().map((l, i) => line(l, speaker, `guion.${id}.${i + 1}`)),
      effects: clauses.effects(f.hace),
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
  const end = clauses.conditions(ending);
  if (end.length === 0) ending.fail('hace falta al menos una condición');
  return { scenes: scenes.map(([scene]) => scene), ending: end };
}
