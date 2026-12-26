/** Adornos del lazo que cambian el volumen: la campanita, el de los sonidos; la nota dorada, el de la música, y el móvil, el de la vibración. */
import { t } from '../content.ts';
import { haptics } from '../haptics/haptics.ts';
import { LEVELS, type Cue, type Level } from '../logic/sound/types.ts';
import { el } from './dom.ts';

interface VolumeOptions { level: Level; onLevel: (level: Level) => void }
export interface Volumes { sound: VolumeOptions; music: VolumeOptions; vibration: VolumeOptions }

function volume(kind: keyof Volumes, look: string, { level, onLevel }: VolumeOptions, cue: Cue = 'campana'): HTMLElement {
  let current = level;
  const paint = () => {
    ornament.dataset.level = current;
    ornament.setAttribute('aria-label', `${t(`settings.${kind}.label`)}: ${t(`settings.${kind}.${current}`)}`);
  };
  const ornament = el('button', { type: 'button', class: `volumen ${look}`, sound: cue, 'data-testid': `volume-${kind}`, onClick: () => {
    current = LEVELS[(LEVELS.indexOf(current) + 1) % LEVELS.length];
    paint();
    onLevel(current);
    if (kind === 'vibration') haptics.play('muestra');
  } });
  paint();
  return ornament;
}

/** Van envueltos para no contar como botones del panel; el envoltorio no ocupa sitio. El móvil solo sale si puede vibrar. */
export const volumes = ({ sound, music, vibration }: Volumes): HTMLElement =>
  el('span', { class: 'volumenes' },
    volume('sound', 'campana', sound),
    haptics.available && volume('vibration', 'movil', vibration, 'elegir'),
    volume('music', 'nota', music));
