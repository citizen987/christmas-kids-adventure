/** Punto único para hacer sonar algo: `sounds.play('objeto')`, `music.play('casa')`. */
import { game } from '../content.ts';
import { Device } from './device.ts';
import { Music } from './music.ts';
import { Player } from './player.ts';

const device = new Device();
export const sounds = new Player(game.content.sounds, device);
export const music = new Music(game.content.music, game.content.sounds, device);

/** Al cambiar de app. El siguiente toque lo despierta. */
export function sleep(): void {
  sounds.hush();
  device.sleep();
}
