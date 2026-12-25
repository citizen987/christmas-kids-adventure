export interface Point { x: number; y: number }
export type Facing = 'down' | 'up' | 'left' | 'right';
export type HeroId = 'aleix' | 'nora';
export const HEROES: readonly HeroId[] = ['aleix', 'nora'];

export interface TileDef { tile: string; solid?: boolean; wall?: boolean }
export interface RoomDef { id: string; floor: string; rects: number[][] }
export interface Placement extends Point { id: string }
export interface FurniturePlacement extends Point { type: string }
export interface FurnitureDef { w: number; h: number; flat?: boolean }

export interface MapData {
  legend: Record<string, TileDef>;
  rows: string[];
  rooms: RoomDef[];
  spawn: Point;
  characters: Placement[];
  items: Placement[];
  furniture: FurniturePlacement[];
}
