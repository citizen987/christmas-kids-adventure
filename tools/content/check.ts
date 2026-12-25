/** Comprobaciones de los datos, con mensajes que dicen dónde está el fallo y cómo arreglarlo. */
import type { Point, Rect } from '../../src/logic/types.ts';

export type Problems = string[];

export class ContentError extends Error {
  readonly problems: Problems;

  constructor(problems: Problems) {
    super(`Hay ${problems.length === 1 ? 'un problema' : `${problems.length} problemas`} en data/:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'ContentError';
    this.problems = problems;
  }
}

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => typeof v === 'object' && v !== null && !Array.isArray(v);
const show = (v: unknown) => (v === undefined ? 'nada' : JSON.stringify(v));

/** Un trozo de los datos y el lugar donde está, para señalarlo si algo falla. */
export class Node {
  readonly value: unknown;
  readonly where: string;
  private readonly problems: Problems;

  constructor(value: unknown, where: string, problems: Problems) {
    this.value = value;
    this.where = where;
    this.problems = problems;
  }

  fail(message: string): void {
    this.problems.push(`${this.where}: ${message}`);
  }

  private at(value: unknown, step: string | number): Node {
    return new Node(value, `${this.where} › ${step}`, this.problems);
  }

  get missing(): boolean {
    return this.value === undefined || this.value === null;
  }

  /** Campos con nombre. Con `allowed`, avisa de los que no existen (suelen ser erratas). */
  fields(allowed?: string[]): Record<string, Node> {
    if (!isDict(this.value)) {
      this.fail(`se esperaban campos con nombre y hay ${show(this.value)}`);
      return new Proxy({}, { get: (_, key) => this.at(undefined, String(key)), ownKeys: () => [] });
    }
    const value = this.value;
    for (const key of Object.keys(value)) if (allowed && !allowed.includes(key)) this.fail(`«${key}» no se reconoce. Puede ser: ${allowed.join(', ')}`);
    const nodes = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.at(v, k)]));
    return new Proxy(nodes, { get: (t, key) => (typeof key === 'string' ? t[key] ?? this.at(undefined, key) : Reflect.get(t, key)) });
  }

  list(): Node[] {
    if (this.missing) return [];
    if (Array.isArray(this.value)) return this.value.map((v, i) => this.at(v, i + 1));
    this.fail('se esperaba una lista');
    return [];
  }

  /** `{clave: valor}` con una sola clave. */
  pair(): [string, Node] | null {
    if (isDict(this.value) && Object.keys(this.value).length === 1) {
      const [key, value] = Object.entries(this.value)[0];
      return [key, this.at(value, key)];
    }
    this.fail(`se esperaba {nombre: valor} y hay ${show(this.value)}`);
    return null;
  }

  text(): string {
    if (typeof this.value === 'string' && this.value.trim() !== '') return this.value.trim();
    this.fail(`se esperaba un texto y hay ${show(this.value)}`);
    return '';
  }

  flag(): boolean {
    if (!this.missing && typeof this.value !== 'boolean') this.fail(`se esperaba true o false y hay ${show(this.value)}`);
    return this.value === true;
  }

  numbers(count: number): number[] {
    if (Array.isArray(this.value) && this.value.length === count && this.value.every((n) => Number.isFinite(n))) return this.value as number[];
    this.fail(`se esperaban ${count} números entre corchetes y hay ${show(this.value)}`);
    return Array(count).fill(0) as number[];
  }

  number(): number {
    if (typeof this.value === 'number') return this.value;
    this.fail(`se esperaba un número y hay ${show(this.value)}`);
    return 0;
  }

  rect(): Rect {
    return this.numbers(4) as Rect;
  }

  point(): Point {
    const [x, y] = this.numbers(2);
    return { x, y };
  }

  /** Un nombre que tiene que existir. */
  one(known: string[], what: string): string {
    const id = this.text();
    if (id && !known.includes(id)) this.fail(`no existe ${what} «${id}». Hay: ${known.join(', ')}`);
    return id;
  }
}
