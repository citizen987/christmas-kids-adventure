/** El sonido del mundo: pasos, puertas y ambientes, según por dónde anda el protagonista. */
import { frames } from 'virtual:atlas';
import { music, sounds } from '../audio/sounds.ts';
import type { Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import { ambienceAt, doorBetween, groundAt } from '../logic/world/soundscape.ts';
import { defOf } from '../logic/world/things.ts';

/** Cada cuánto se vuelve a mirar qué se oye. */
const EVERY = 0.2;
/** Mientras alguien habla, el ambiente se retira. */
const TALKING = 0.4;
/** Al aire libre, la música llega desde la casa. */
const OUTSIDE = 0.45;

export class Soundscape {
  private last: Point;
  private wait = 0;
  private zone?: string;

  constructor(private readonly session: Session) {
    this.last = { ...session.position };
  }

  /** Ambiente. Sigue durante las conversaciones. */
  listen(seconds: number, talking: boolean): void {
    this.wait -= seconds;
    if (this.wait > 0) return;
    this.wait = EVERY;
    const { world, state: { pos } } = this.session;
    // Bajo el marco de una puerta no hay zona: vale la que se deja.
    this.zone = world.zoneAt(pos) ?? this.zone;
    const mix = ambienceAt(world, pos, this.zone);
    if (talking) for (const id of Object.keys(mix)) mix[id] *= TALKING;
    sounds.ambience(mix);
    music.soften((world.isOpen(pos) ? OUTSIDE : 1) * (talking ? TALKING : 1));
  }

  /** Tras moverse: `step` si acaba de apoyar un pie. */
  move(step: boolean): void {
    const { world, game, position } = this.session;
    const door = doorBetween(world, this.last, position);
    this.last = { ...position };
    if (door) sounds.playWorld(door);
    if (step) sounds.playWorld(game.content.steps[this.ground(position)]);
  }

  quiet(): void {
    this.wait = 0;
    sounds.ambience({});
    sounds.hush();
    // En la pausa se oye a su volumen: ahí es donde se elige.
    music.soften(1);
  }

  private ground(p: Point): string {
    const { world } = this.session;
    const rug = world.map.furniture.some((f) => {
      if (f.hidden || !defOf(f, world.furnitureDefs).rug) return false;
      const { w, h } = frames[`mueble/${f.look ?? f.type}`].frame;
      return Math.abs(p.x - f.x) <= w / 2 && p.y <= f.y && p.y >= f.y - h;
    });
    return rug ? 'alfombra' : groundAt(world, p);
  }
}
