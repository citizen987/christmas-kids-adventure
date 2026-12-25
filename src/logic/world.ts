import type { FurnitureDef, HeroId, MapData, Placement, Point, RoomDef, TileDef } from './types';

/** El personaje `companion` del mapa es el niño o la niña que no se ha elegido. */
export function otherHero(hero: HeroId): HeroId {
  return hero === 'aleix' ? 'nora' : 'aleix';
}

/** Escenario completo: una única cuadrícula con las dos plantas y el jardín. */
export class World {
  readonly width: number;
  readonly height: number;
  readonly characters: Placement[];
  private readonly blocked: Uint8Array;

  constructor(
    readonly map: MapData,
    readonly furnitureDefs: Record<string, FurnitureDef>,
    hero: HeroId,
  ) {
    this.height = map.rows.length;
    this.width = map.rows[0].length;
    this.characters = map.characters.map((c) => ({
      ...c,
      id: c.id === 'companion' ? otherHero(hero) : c.id,
    }));
    this.blocked = new Uint8Array(this.width * this.height);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.tileAt(x, y)?.solid) this.block(x, y);
      }
    }
    for (const f of map.furniture) {
      const def = furnitureDefs[f.type];
      if (def.flat) continue;
      for (let y = f.y; y < f.y + def.h; y++) {
        for (let x = f.x; x < f.x + def.w; x++) this.block(x, y);
      }
    }
    for (const c of this.characters) this.block(c.x, c.y);
  }

  private block(x: number, y: number): void {
    this.blocked[y * this.width + x] = 1;
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  tileAt(x: number, y: number): TileDef | undefined {
    return this.inside(x, y) ? this.map.legend[this.map.rows[y][x]] : undefined;
  }

  isWalkable(x: number, y: number): boolean {
    return (
      Number.isInteger(x) && Number.isInteger(y) && this.inside(x, y) &&
      this.blocked[y * this.width + x] === 0
    );
  }

  /** Las estancias pequeñas (piscina, caseta) van antes que el jardín que las rodea. */
  roomAt(p: Point): RoomDef | undefined {
    return this.map.rooms.find((room) =>
      room.rects.some(([x, y, w, h]) => p.x >= x && p.y >= y && p.x < x + w && p.y < y + h),
    );
  }
}
