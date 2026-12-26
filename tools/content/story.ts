/** Guion: un archivo por capítulo en `data/guion/`. Formato en `docs/escribir-el-guion.md`. */
import { ANY, COMPANION, FACES, HERO, type ArgKind, type Face, type Happening, type Line, type Scene, type StoryData, type Trigger, type TriggerKind } from '../../src/logic/story/types.ts';
import { matches } from '../../src/logic/story/matches.ts';
import type { Node } from './check.ts';
import type { ClauseReader } from './clauses.ts';
import type { SoundReader } from './sounds.ts';

/** Lo que cabe en la caja de diálogo del móvil, y lo que lee sin cansarse un niño de 7 años. */
export const MAX_LINE = 140;
const TRIGGERS: Record<TriggerKind, ArgKind> = { hablar: 'personaje', coger: 'objeto', usar: 'objeto', entrar: 'estancia', tocar: 'mueble', reunir: 'coleccion', llamar: 'personaje' };

export function compileStory(chapters: [id: string, node: Node][], ending: Node, clauses: ClauseReader, sounds: SoundReader, texts: Record<string, string>): StoryData {
  const { known, people, furniture } = clauses;

  const trigger = (node: Node): Trigger => {
    const on = Object.keys(TRIGGERS).find((k) => typeof node.value === 'object' && node.value !== null && k in node.value) as TriggerKind | undefined;
    if (!on) {
      node.fail('se esperaba {hablar: personaje}, {coger: objeto}, {tocar: mueble}, {usar: objeto, con: personaje, objeto o mueble}, {entrar: estancia}, {reunir: colección} o {llamar: acompanante}');
      return { on: 'hablar', id: '' };
    }
    const f = node.fields({ usar: ['usar', 'con', 'en'], tocar: ['tocar', 'en'] }[on as string] ?? [on]);
    if (on === 'reunir') return { on, ...clauses.collection(f[on]) };
    const id = clauses.ref(f[on], TRIGGERS[on], on === 'usar' ? ANY : undefined);
    if (on === 'llamar' && id !== COMPANION) f[on].fail(`solo se puede llamar a «${COMPANION}»`);
    const result: Trigger = { on, id };
    if (!f.con.missing) {
      result.with = (Array.isArray(f.con.value) ? f.con.list() : [f.con]).map((target) => {
        const name = target.value as string;
        const kinds = [people, known.items, furniture].filter((list) => list.includes(name));
        if (kinds.length > 1) target.fail(`«${name}» es a la vez un objeto y un mueble. Cambia el nombre de uno`);
        return known.heroes.includes(name) ? clauses.ref(target, 'personaje') : target.one([...people, ...known.items, ...furniture], 'el personaje, objeto o mueble');
      });
      if (result.with.length === 0) f.con.fail('la lista está vacía');
    }
    if (!f.en.missing) {
      const types = on === 'tocar' ? [id] : result.with ?? [];
      result.room = clauses.ref(f.en, 'estancia');
      if (!known.furniture.some((p) => types.includes(p.type) && p.room === result.room)) f.en.fail(`en «${result.room}» no hay ningún mueble «${types.join('» o «')}»`);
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

  /** `{suena: ladrido}` y `{cara: riendo}` valen para la frase que llevan detrás. */
  const lines = (node: Node, speaker: string, id: string): Line[] => {
    const result: Line[] = [];
    let extra: Pick<Line, 'sound' | 'face'> = {};
    for (const item of node.list()) {
      const has = (key: string) => typeof item.value === 'object' && item.value !== null && key in item.value;
      if (has('suena')) extra.sound = sounds.one(item.fields(['suena']).suena);
      else if (has('cara')) extra.face = item.fields(['cara']).cara.one([...FACES], 'la cara') as Face;
      else {
        result.push({ ...line(item, speaker, `guion.${id}.${result.length + 1}`), ...extra });
        extra = {};
      }
    }
    if (extra.sound) node.fail(`detrás de {suena: ${extra.sound}} falta la frase con la que se oye`);
    if (extra.face) node.fail(`detrás de {cara: ${extra.face}} falta la frase que se dice con ella`);
    return result;
  };

  const scenes = chapters.flatMap(([chapter, node]) => Object.entries(node.fields()).map(([name, scene]): [Scene, Node] => {
    const id = `${chapter}.${name}`;
    const f = scene.fields(['cuando', 'si', 'pistas', 'donde', 'dice', 'hace', 'repite']);
    const on = trigger(f.cuando);
    // Con varios destinatarios no se sabe a quién se ha tocado: habla quien juega, salvo que se diga otra cosa.
    const target = on.on === 'hablar' || on.on === 'llamar' ? on.id : on.with?.length === 1 ? on.with[0] : undefined;
    const speaker = target && people.includes(target) ? target : HERO;
    if (f.dice.missing && f.hace.missing) scene.fail('no dice ni hace nada');
    if (!f.pistas.missing && (f.dice.missing || !f.hace.missing || !f.repite.flag())) f.pistas.fail('solo en una escena con «dice», con «repite: true» y sin «hace»');
    if (!f.donde.missing && f.pistas.missing) f.donde.fail('solo sirve junto a «pistas»');
    return [{
      id,
      trigger: on,
      when: clauses.conditions(f.si),
      lines: lines(f.dice, speaker, id),
      ...(!f.pistas.missing && { hints: lines(f.pistas, speaker, `${id}.pista`) }),
      ...(!f.donde.missing && { place: clauses.ref(f.donde, 'estancia') }),
      effects: clauses.effects(f.hace),
      repeat: f.repite.flag(),
    }, scene];
  }));

  // Lo que está detrás de una escena que siempre encaja no saldría nunca.
  const closed: Scene[] = [];
  const blockerOf = (t: Happening) => closed.find((s) => matches(s.trigger, t));
  for (const [scene, node] of scenes) {
    const { with: targets, ...rest } = scene.trigger;
    const blockers = targets ? targets.map((w) => blockerOf({ ...rest, with: w })) : [blockerOf(rest)];
    const blocker = blockers.every(Boolean) && blockers[0];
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
