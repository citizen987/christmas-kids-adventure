/** Escenas del guion ya compiladas. Ver `docs/escribir-el-guion.md`. */

/** Nombres que se pueden usar en el guion en lugar de un personaje concreto. */
export const HERO = 'yo';
export const COMPANION = 'acompanante';

export type TriggerKind = 'hablar' | 'coger' | 'usar' | 'entrar';
/** `id` es el personaje, objeto o estancia. En `usar`, `id` es el objeto y `with`, sobre quién o qué. */
export interface Trigger { on: TriggerKind; id: string; with?: string }
/** Una condición o un efecto: su nombre y a qué se refiere. */
export interface Clause { op: string; arg: string; not?: boolean }
/** `text` es una clave de texto. */
export interface Line { who: string; text: string }

export interface Scene {
  /** `capitulo.escena` */
  id: string;
  trigger: Trigger;
  when: Clause[];
  lines: Line[];
  effects: Clause[];
  repeat: boolean;
}

export interface StoryData {
  /** Por orden de prioridad. */
  scenes: Scene[];
  ending: Clause[];
}

/** A qué se puede referir una condición o un efecto. */
export type ArgKind = 'personaje' | 'objeto' | 'estancia' | 'escena' | 'marca';
