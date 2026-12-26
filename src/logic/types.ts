/** Forma de los datos ya compilados. Los escribe `tools/content/` a partir de `data/`. */
import type { HapticData } from './haptics/types.ts';
import type { SoundData, Tune, TuneId } from './sound/types.ts';
import type { Clause, StoryData } from './story/types.ts';

export interface Point { x: number; y: number }
export type Facing = 'down' | 'up' | 'left' | 'right';

/** `["rect", x, y, ancho, alto]` o `["ellipse", centroX, centroY, radioX, radioY]`. */
export type Shape = [kind: string, a: number, b: number, c: number, d: number];
/** `[x, y, ancho, alto]` */
export type Rect = [x: number, y: number, w: number, h: number];

export interface RoomDef { id: string; zone: string; shapes: Shape[] }
/** Trozo del escenario que se ilumina a la vez. Lleva el nombre de una de sus estancias. */
export interface ZoneDef { id: string; rects: Rect[]; /** Al aire libre: nieva y se ve el aliento. */ open?: boolean; /** Lo que se oye en toda ella. */ ambience?: string }
/** Cómo queda algo mientras se cumpla `when`. Lo que no dice, sigue como estaba. */
export interface ThingState extends Partial<Point> { when: Clause[]; look?: string; hidden?: boolean; facing?: Facing; roams?: number; touched?: Touched }
/** Cómo responde un personaje al tocarlo, antes de que se llegue hasta él. */
export interface Touched { /** En vez de su voz. */ sound?: string; /** No se vuelve a mirar: duerme o disimula. */ still?: boolean; /** Se hace pasar por un mueble: no se le resalta. */ blends?: boolean }
/** Algo colocado en el escenario. Vale el primer estado que se cumpla y, si no hay ninguno, lo de fuera. */
export interface Thing extends Point {
  /** Dibujo, si no es el que le toca por su nombre. */
  look?: string;
  hidden?: boolean;
  /** Hacia dónde mira cuando nadie le habla. Sin él, de frente. */
  facing?: Facing;
  /** Pasea alrededor de su sitio, como mucho a estos píxeles. */
  roams?: number;
  touched?: Touched;
  states?: ThingState[];
}
/** Hasta que se entra donde está, espera en `from` y, al ver al protagonista, corre a su sitio pasando por `path`. */
export interface Flight { from: Point; path: Point[]; sound: string }
export interface Placement extends Thing { id: string; /** Mueve la cola cuando se acerca el protagonista. */ wags?: boolean; flees?: Flight }
export interface FurniturePlacement extends Thing { type: string; /** Sin ella está fuera de alcance. */ room?: string }
/**
 * Hueco que ocupa un mueble en el suelo, apoyado en su punto (centro de la base).
 * `flat`: `suelo` y `pared` van pintados en el fondo; `dintel` es un marco por el que se pasa.
 */
export interface FurnitureDef {
  shape: string;
  w: number;
  h: number;
  flat?: string;
  /** Si se mueve solo, dibujos por segundo. */
  fps?: number;
  /** Alumbra el suelo con luz de fuego. */
  glow?: boolean;
  /** Lo que se oye al acercarse. */
  ambience?: string;
  /** En una puerta, lo que suena al cruzarla. */
  passing?: string;
  /** Alfombra: cambia el sonido de los pasos. */
  rug?: boolean;
  /** Suelta nieve al tocarlo, con este sonido. */
  sheds?: string;
  /** Un pájaro puede posarse en él, a esta altura. */
  perch?: number;
  /** Si se pone durante la partida, antes pasa una vez su tira, con este sonido. */
  arrives?: { fps: number; sound?: string };
  /** Píxeles de su dibujo que son aire, por encima de él. */
  air?: number;
  /** Hace avanzar la historia: mientras tenga algo nuevo, se señala como un objeto. */
  key?: boolean;
  /** Solo se mira justo desde delante, aunque se tape: un espejo. */
  frontal?: boolean;
}

/** Todas las medidas van en píxeles del escenario, sin cuadrícula. */
export interface MapData {
  size: { w: number; h: number };
  /** Altura de la cara frontal de los muros, por debajo de su remate. */
  wallFace: number;
  /** De la más pequeña a la más grande: la piscina va antes que el jardín que la rodea. */
  rooms: RoomDef[];
  zones: ZoneDef[];
  walls: { style: string; rect: Rect }[];
  fences: Rect[];
  spawn: Point;
  /** `acompanante` es el niño o la niña que no se ha elegido. */
  characters: Placement[];
  items: Placement[];
  furniture: FurniturePlacement[];
  // Para pintar el fondo y saber qué se pisa:
  floors: { type: string; rects: Rect[] }[];
  path: { width: number; lines: [number, number][][] };
  decks: Rect[];
  pool: Rect;
  /** Lo que suena al posarse y al echar a volar el pájaro del jardín. */
  bird: { lands: string; leaves: string };
}

/** Objetos que se cuentan juntos y no ocupan inventario. */
export interface Collection { id: string; items: string[] }

/** Hoja que cuenta qué se sabe de cada objeto de una colección. Sus textos: `case.regalo_rojo.lost`, `.found`, `.free` y `.back`. */
export interface Casefile {
  collection: string;
  /** Desde cuándo se puede mirar. */
  when: Clause[];
  /** `found`: desde cuándo se sabe dónde está; `art` es su viñeta, `looks` cómo cambia (vale la primera) y `freeArt` la de cuando se puede coger. */
  entries: { item: string; found: Clause[]; art: string; looks: { when: Clause[]; art: string }[]; freeArt: string }[];
  /** Notas al pie, `case.note.1`…: vale la primera que se cumpla. */
  notes: Clause[][];
}

/** Todo el contenido del juego. */
export interface Content {
  /** El primero es el original. */
  languages: { id: string; name: string }[];
  /** Textos de cada idioma, por clave. */
  texts: Record<string, Record<string, string>>;
  /** Lo que falta por traducir. */
  untranslated: string[];
  map: MapData;
  furniture: Record<string, FurnitureDef>;
  heroes: string[];
  characters: string[];
  items: string[];
  collections: Collection[];
  casefile?: Casefile;
  cover: string[];
  story: StoryData;
  sounds: SoundData;
  haptics: HapticData;
  music: Record<TuneId, Tune>;
  /** Sonido de los pasos en cada tipo de suelo. */
  steps: Record<string, string>;
  /** Personajes que salen en la imagen del final. */
  ending: { art: string[] };
}
