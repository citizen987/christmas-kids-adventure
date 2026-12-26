/** El petirrojo del jardín, en pantalla: dibujo, saltitos, aleteo y canto. Sus reglas están en `logic/world/bird.ts`. */
import type * as Phaser from 'phaser';
import { sounds } from '../audio/sounds.ts';
import type { Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import { Bird, type Perch } from '../logic/world/bird.ts';
import { defOf } from '../logic/world/things.ts';
import { calm } from '../motion.ts';

/** Volando va por encima de todo menos de los avisos. */
const SKY = 9_500;
const FLAPS_PER_SECOND = 12;
/** Posado, repite estos gestos: mira, picotea, da un saltito y se gira. */
const ROUND = 3.6;
/** Medio lado del hueco para tocarlo, en píxeles de pantalla. */
const FINGER = 22;

export class Robin {
  readonly bird = new Bird();
  private readonly image: Phaser.GameObjects.Image;
  private clock = 0;

  constructor(scene: Phaser.Scene, private readonly session: Session) {
    this.image = scene.add.image(0, 0, 'atlas', 'efecto/pajaro_1').setOrigin(0.5, 1).setVisible(false);
  }

  update(seconds: number): void {
    const { world, position } = this.session;
    const { bird, image } = this;
    if (calm.matches) { image.setVisible(false); return; }
    this.clock += seconds;
    const event = bird.update(seconds, world.isOpen(position) ? position : undefined, this.perches());
    if (event) this.sing(event);
    image.setVisible(bird.visible);
    if (!bird.visible) return;
    const t = this.clock % (ROUND * 2);
    const beat = t % ROUND;
    const hop = !bird.flying && beat > 1.5 && beat < 1.65 ? 2 : 0;
    const peck = (beat > 0.6 && beat < 0.75) || (beat > 0.9 && beat < 1.05);
    const pose = bird.flying ? 3 + (Math.floor(this.clock * FLAPS_PER_SECOND) % 2) : peck ? 2 : 1;
    image.setFrame(`efecto/pajaro_${pose}`)
      .setFlipX(bird.flying ? bird.left : bird.left !== t > ROUND + 1.55)
      .setPosition(Math.round(bird.at.x), Math.round(bird.at.y) - hop)
      .setDepth(bird.perch ? bird.perch.y + 0.5 : SKY);
  }

  /** Han tocado ahí, o el mueble que está en ese sitio: si es donde está, se va. */
  startle(finger: Point, zoom: number, shaken?: Point): void {
    const { bird } = this;
    if (!bird.perch || calm.matches) return;
    const reach = FINGER / zoom;
    const touched = Math.abs(finger.x - bird.at.x) < reach && Math.abs(finger.y - (bird.at.y - 5)) < reach;
    const below = shaken && shaken.x === bird.perch.x && shaken.y === bird.perch.y;
    if ((touched || below) && bird.scare(this.session.position)) this.sing('leaves');
  }

  private sing(event: 'lands' | 'leaves'): void {
    const { lands, leaves } = this.session.game.content.map.bird;
    sounds.playWorld(event === 'lands' ? lands : leaves);
  }

  private perches(): Perch[] {
    const { map, furnitureDefs } = this.session.world;
    return map.furniture.flatMap((f) => {
      const { perch } = defOf(f, furnitureDefs);
      return perch && !f.hidden ? [{ x: f.x, y: f.y, height: perch }] : [];
    });
  }
}
