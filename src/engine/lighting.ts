/** Ilumina la zona en la que se está y deja las demás en penumbra. */
import type * as Phaser from 'phaser';
import type { Point } from '../logic/types.ts';
import type { World } from '../logic/world/world.ts';

/** Cuánto se oscurecen las zonas en las que no se está, y lo que tarda el cambio. */
const DIM = 0.33;
const DIM_SECONDS = 0.3;
const VEIL_COLOR = 0x170f30;
/** Los dibujos se tiñen algo más azules que el velo, para que no se apaguen. */
const TINT = [0x17, 0x0f, 0x60];

/** Lo que se alarga por fuera del escenario la penumbra de las zonas del borde: de lejos se ve la nieve de alrededor. */
const BEYOND = 400;

type Thing = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;
/** `dim`: cuánto está atenuada la zona, de 0 a 1. */
interface Zone { veil: Phaser.GameObjects.Graphics; things: Thing[]; dim: number }

export class Lighting {
  private readonly zones = new Map<string, Zone>();

  constructor(scene: Phaser.Scene, private readonly world: World) {
    for (const { id, rects } of world.map.zones) {
      const veil = scene.add.graphics().setDepth(-1).fillStyle(VEIL_COLOR, 1);
      for (const [x, y, w, h] of rects) {
        const [left, top] = [x > 0 ? x : -BEYOND, y > 0 ? y : -BEYOND];
        const [right, bottom] = [x + w < world.width ? x + w : world.width + BEYOND, y + h < world.height ? y + h : world.height + BEYOND];
        veil.fillRect(left, top, right - left, bottom - top);
      }
      this.zones.set(id, { veil, things: [], dim: 1 });
    }
  }

  /** `thing` se atenúa con la zona en la que está `at`. Si estaba en otra, se cambia. */
  add(thing: Thing, at: Point): void {
    for (const zone of this.zones.values()) zone.things = zone.things.filter((t) => t !== thing && t.active);
    const zone = this.zones.get(this.world.zoneAt(at) ?? '');
    zone?.things.push(thing);
    thing.setTint(tint(zone?.dim ?? 0));
  }

  /** Luz que hay en un punto: 1 donde se está, 0 en las demás zonas. */
  lightAt(at: Point): number {
    return 1 - (this.zones.get(this.world.zoneAt(at) ?? '')?.dim ?? 0);
  }

  /** Fundido hacia la zona en la que está `at`. Con `Infinity`, de golpe. */
  update(at: Point, seconds: number): void {
    const here = this.world.roomAt(at)?.zone;
    if (!here) return;
    const step = seconds / DIM_SECONDS;
    for (const [id, zone] of this.zones) {
      const target = id === here ? 0 : 1;
      if (zone.dim === target && seconds !== Infinity) continue;
      zone.dim = target > zone.dim ? Math.min(target, zone.dim + step) : Math.max(target, zone.dim - step);
      zone.veil.setAlpha(zone.dim * DIM);
      for (const thing of zone.things) if (thing.active) thing.setTint(tint(zone.dim));
    }
  }
}

/** Color con el que se tiñe un dibujo en una zona así de atenuada. */
function tint(zoneDim: number): number {
  const dim = zoneDim * DIM;
  const [r, g, b] = TINT.map((dark) => Math.round(255 * (1 - dim) + dark * dim));
  return (r << 16) | (g << 8) | b;
}
