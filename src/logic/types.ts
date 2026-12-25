export interface Point { x: number; y: number }
export type Facing = 'down' | 'up' | 'left' | 'right';
export type HeroId = 'aleix' | 'nora';
export const HEROES: readonly HeroId[] = ['aleix', 'nora'];

/** `["rect", x, y, ancho, alto]` o `["ellipse", centroX, centroY, radioX, radioY]`. */
export type Shape = [kind: string, a: number, b: number, c: number, d: number];

export interface RoomDef { id: string; shapes: Shape[] }
export interface Placement extends Point { id: string }
export interface FurniturePlacement extends Point { type: string }
/** Hueco que ocupa un mueble en el suelo, apoyado en su punto (centro de la base). */
export interface FurnitureDef { shape: string; w: number; h: number; flat?: boolean }

/** Todas las medidas van en píxeles del escenario, sin cuadrícula. */
export interface MapData {
  size: { w: number; h: number };
  /** Altura de la cara frontal de los muros, por debajo de su remate. */
  wallFace: number;
  rooms: RoomDef[];
  walls: { style: string; rect: number[] }[];
  fences: number[][];
  spawn: Point;
  characters: Placement[];
  items: Placement[];
  furniture: FurniturePlacement[];
}
