/** Escenas del guion ya compiladas. Ver `docs/escribir-el-guion.md`. */

/** Nombres que se pueden usar en el guion en lugar de un personaje concreto. */
export const HERO = 'yo';
export const COMPANION = 'acompanante';

/** En `usar`, cualquier objeto. */
export const ANY = 'cualquiera';

export type TriggerKind = 'hablar' | 'coger' | 'usar' | 'entrar' | 'tocar' | 'reunir' | 'llamar';
/**
 * Lo que provoca una escena. `id` es el personaje, objeto, estancia, mueble o colección. En `usar`, `id` es
 * el objeto y `with`, sobre quién o qué: vale cualquiera de la lista. `room` distingue muebles
 * iguales en estancias distintas. `count`, en `reunir`, es con cuántos sale.
 */
export interface Trigger { on: TriggerKind; id: string; with?: string[]; room?: string; count?: number }
/** Lo que ha pasado en la partida, con un solo destinatario. */
export type Happening = Omit<Trigger, 'with'> & { with?: string };
/** Una condición o un efecto: su nombre y a qué se refiere. */
export interface Clause {
  op: string;
  arg: string;
  not?: boolean;
  /** Cuántos hacen falta. Sin él, todos. */
  count?: number;
  /** En `alguna`: basta con que se cumpla una de estas. */
  any?: Clause[];
}
/** Expresiones de los retratos. Cada una es un dibujo, `retrato/<personaje>_<cara>`. */
export const FACES = ['contento', 'sorprendido', 'preocupado', 'riendo', 'disimulando', 'suplicando', 'dormido'] as const;
export type Face = (typeof FACES)[number];

/** `text` es una clave de texto; `sound`, lo que suena al salir la frase; `face`, la cara con que se dice, si no es la de siempre. */
export interface Line { who: string; text: string; sound?: string; face?: Face }

export interface Scene {
  /** `capitulo.escena` */
  id: string;
  trigger: Trigger;
  when: Clause[];
  lines: Line[];
  /** Lo que se dice antes que `lines`, de más vago a más claro: una frase cada vez que se pregunta. */
  hints?: Line[];
  /** Estancia a la que hay que ir: se señala a la segunda pista. */
  place?: string;
  effects: Clause[];
  repeat: boolean;
}

export interface StoryData {
  /** Por orden de prioridad. */
  scenes: Scene[];
  ending: Clause[];
}

/** A qué se puede referir una condición o un efecto. */
export type ArgKind = 'personaje' | 'objeto' | 'estancia' | 'escena' | 'marca' | 'mueble' | 'coleccion';
