/** Punto único para hacer vibrar el móvil: `haptics.play('contesta')`. Si además suena, mejor `feedback`. */
import { game } from '../content.ts';
import { browserMotor } from './motor.ts';
import { HapticPlayer } from './player.ts';

export const haptics = new HapticPlayer(game.content.haptics, browserMotor);
