/** Un momento, para el oído y para la mano. Quien lo pide no sabe cómo suena ni si vibra: lo dicen los datos. */
import { sounds } from './audio/sounds.ts';
import { haptics } from './haptics/haptics.ts';
import type { Cue } from './logic/sound/types.ts';

export function feedback(cue: Cue): void {
  sounds.play(cue);
  haptics.play(cue);
}
