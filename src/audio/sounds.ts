/** Punto único para hacer sonar algo: `sounds.play('objeto')`. */
import { game } from '../content.ts';
import { Player } from './player.ts';

export const sounds = new Player(game.content.sounds);
