/** Forma de los datos ya compilados. Los escribe `tools/content/` a partir de `data/`. */
import type { StoryData } from './story/types.ts';

export interface Point { x: number; y: number }
export type Facing = 'down' | 'up' | 'left' | 'right';

/** `["rect", x, y, ancho, alto]` o `["ellipse", centroX, centroY, radioX, radioY]`. */
export type Shape = [kind: string, a: number, b: number, c: number, d: number];
/** `[x, y, ancho, alto]` */
export type Rect = [x: number, y: number, w: number, h: number];

export interface RoomDef { id: string; zone: string; shapes: Shape[] }
/** Trozo del escenario que se ilumina a la vez. Lleva el nombre de una de sus estancias. */
export interface ZoneDef { id: string; rects: Rect[] }
export interface Placement extends Point { id: string }
export interface FurniturePlacement extends Point { type: string; /** Sin ella está fuera de alcance. */ room?: string }
/**
 * Hueco que ocupa un mueble en el suelo, apoyado en su punto (centro de la base).
 * `flat`: `suelo` y `pared` van pintados en el fondo; `dintel` es un marco por el que se pasa.
 */
export interface FurnitureDef { shape: string; w: number; h: number; flat?: string }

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
  // Solo para pintar el fondo:
  floors: { type: string; rects: Rect[] }[];
  path: { width: number; lines: [number, number][][] };
  decks: Rect[];
  pool: Rect;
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
  cover: string[];
  story: StoryData;
  ending: { art: string };
}
