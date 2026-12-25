export interface Point { x: number; y: number }
export type Facing = 'down' | 'up' | 'left' | 'right';
export type HeroId = 'aleix' | 'nora';
export const HEROES: readonly HeroId[] = ['aleix', 'nora'];

/** `["rect", x, y, ancho, alto]` o `["ellipse", centroX, centroY, radioX, radioY]`. */
export type Shape = [kind: string, a: number, b: number, c: number, d: number];

export interface RoomDef { id: string; zone: string; shapes: Shape[] }
/** Trozo del escenario que se ilumina a la vez. Salón y comedor comparten zona; el jardín y la piscina, también. */
export interface ZoneDef { id: string; rects: number[][] }
export interface Placement extends Point { id: string }
export interface FurniturePlacement extends Point { type: string }
/** `flat`: `suelo` y `pared` van pintados en el fondo; `dintel` es un marco por el que se pasa. */
/** Hueco que ocupa un mueble en el suelo, apoyado en su punto (centro de la base). */
export interface FurnitureDef { shape: string; w: number; h: number; flat?: string }

/** Todas las medidas van en píxeles del escenario, sin cuadrícula. */
export interface MapData {
  size: { w: number; h: number };
  /** Altura de la cara frontal de los muros, por debajo de su remate. */
  wallFace: number;
  rooms: RoomDef[];
  zones: ZoneDef[];
  walls: { style: string; rect: number[] }[];
  fences: number[][];
  spawn: Point;
  characters: Placement[];
  items: Placement[];
  furniture: FurniturePlacement[];
}
