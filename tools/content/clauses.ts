/** Condiciones y efectos del guion: lee cada uno y comprueba que lo que nombra existe. */
import { ANY_OF, CONDITIONS } from '../../src/logic/story/conditions.ts';
import { EFFECTS } from '../../src/logic/story/effects.ts';
import { COMPANION, type ArgKind, type Clause } from '../../src/logic/story/types.ts';
import type { Collection, FurniturePlacement } from '../../src/logic/types.ts';
import type { Node } from './check.ts';

const NAMES: Record<ArgKind, string> = {
  personaje: 'el personaje', objeto: 'el objeto', estancia: 'la estancia', escena: 'la escena', marca: 'la marca', mueble: 'el mueble', coleccion: 'la colección',
};

/** Todo lo que se puede nombrar. */
export interface Known {
  characters: string[]; heroes: string[]; items: string[]; placedItems: string[]; collections: Collection[];
  rooms: string[]; furniture: FurniturePlacement[]; scenes: string[];
}

export class ClauseReader {
  readonly known: Known;
  /** Personajes a los que se puede nombrar: a los protagonistas, por su papel. */
  readonly people: string[];
  /** Los muebles que están en alguna estancia: a los de alrededor no se llega. */
  readonly furniture: string[];
  private readonly marks = new Set<string>();
  private readonly given: Set<string>;
  /** Se revisan al final, cuando ya se sabe qué marca cada escena. */
  private readonly readMarks: Node[] = [];

  constructor(known: Known) {
    this.known = known;
    this.people = [...known.characters.filter((c) => !known.heroes.includes(c)), COMPANION];
    this.furniture = [...new Set(known.furniture.filter((f) => f.room).map((f) => f.type))];
    this.given = new Set(known.placedItems);
  }

  ref(node: Node, kind: ArgKind, all?: string): string {
    if (all && node.value === all) return all;
    if (kind === 'marca') return node.text();
    if (kind === 'personaje' && this.known.heroes.includes(node.value as string)) {
      node.fail(`«${node.value}» puede ser quien juega. Usa «${COMPANION}» para el otro niño`);
      return '';
    }
    const { items, rooms, scenes, collections } = this.known;
    const ids = { personaje: this.people, objeto: items, estancia: rooms, escena: scenes, mueble: this.furniture, coleccion: collections.map((c) => c.id) }[kind];
    return node.one(all ? [...ids, all] : ids, NAMES[kind]);
  }

  conditions(node: Node): Clause[] {
    return node.list().flatMap((c) => this.condition(c));
  }

  private condition(node: Node, not = false): Clause[] {
    const pair = node.pair();
    if (!pair) return [];
    const [op, arg] = pair;
    const negated = not && { not };
    if (op === 'no' && !not) return this.condition(arg, true);
    if (op === ANY_OF) {
      const any = this.conditions(arg);
      if (any.length < 2) arg.fail('hacen falta al menos dos condiciones entre las que elegir');
      return [{ op, arg: '', any, ...negated }];
    }
    if (!Object.hasOwn(CONDITIONS, op)) {
      node.fail(`no existe la condición «${op}». Hay: no, ${ANY_OF}, ${Object.keys(CONDITIONS).join(', ')}`);
      return [];
    }
    const { arg: kind, all, counts } = CONDITIONS[op];
    if (counts && Array.isArray(arg.value)) {
      const { id, count } = this.collection(arg);
      return [{ op, arg: id, count, ...negated }];
    }
    if (kind === 'marca') this.readMarks.push(arg);
    return [{ op, arg: this.ref(arg, kind, all), ...negated }];
  }

  /** `nombre`, que son todos los de la colección, o `[nombre, cuántos]`. */
  collection(node: Node): { id: string; count: number } {
    const [name, amount] = Array.isArray(node.value) ? node.list() : [node];
    const id = name ? this.ref(name, 'coleccion') : '';
    const total = this.known.collections.find((c) => c.id === id)?.items.length ?? Infinity;
    if (name === node) return { id, count: total };
    const count = amount?.number() ?? 0;
    if (!Number.isInteger(count) || count < 1 || count > total) node.fail(`se esperaba [nombre, cuántos], entre 1 y ${total}`);
    return { id, count };
  }

  effects(node: Node): Clause[] {
    return node.list().flatMap((e) => {
      const pair = e.pair();
      if (!pair) return [];
      const [op, arg] = pair;
      if (!Object.hasOwn(EFFECTS, op)) {
        e.fail(`no existe el efecto «${op}». Hay: ${Object.keys(EFFECTS).join(', ')}`);
        return [];
      }
      const id = this.ref(arg, EFFECTS[op].arg);
      if (op === 'marcar') this.marks.add(id);
      if (op === 'dar') this.given.add(id);
      return [{ op, arg: id }];
    });
  }

  /** Con todo leído: marcas que nadie pone y objetos que no se pueden conseguir. */
  finish(items: Node): void {
    for (const node of this.readMarks) if (!this.marks.has(node.value as string)) node.fail(`ninguna escena hace {marcar: ${node.value}}`);
    for (const id of this.known.items) if (!this.given.has(id)) items.fail(`el objeto «${id}» no se puede conseguir: ponle «lugar» o dalo en una escena`);
  }
}
