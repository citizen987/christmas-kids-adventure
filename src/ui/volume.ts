/** Adornos del lazo que cambian el volumen: la campanita, el de los sonidos, y la nota dorada, el de la música. */
import { t } from '../content.ts';
import { LEVELS, type Level } from '../logic/sound/types.ts';
import { el } from './dom.ts';

export interface VolumeOptions { level: Level; onLevel: (level: Level) => void }
export interface Volumes { sound: VolumeOptions; music: VolumeOptions }

function volume(kind: keyof Volumes, look: string, { level, onLevel }: VolumeOptions): HTMLElement {
  let current = level;
  const paint = () => {
    ornament.dataset.level = current;
    ornament.setAttribute('aria-label', `${t(`settings.${kind}.label`)}: ${t(`settings.${kind}.${current}`)}`);
  };
  const ornament = el('button', { type: 'button', class: `volumen ${look}`, sound: 'campana', 'data-testid': `volume-${kind}`, onClick: () => {
    current = LEVELS[(LEVELS.indexOf(current) + 1) % LEVELS.length];
    paint();
    onLevel(current);
  } });
  paint();
  return ornament;
}

/** Los dos, uno en cada punta. Van envueltos para no contar como botones del panel; el envoltorio no ocupa sitio. */
export const volumes = ({ sound, music }: Volumes): HTMLElement =>
  el('span', { class: 'volumenes' }, volume('sound', 'campana', sound), volume('music', 'nota', music));
