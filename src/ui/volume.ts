/** Adornos del lazo que cambian el volumen: la campanita, el de los sonidos; la nota dorada, el de la música, y el móvil, el de la vibración. */
import { t } from '../content.ts';
import { haptics } from '../haptics/haptics.ts';
import { LEVELS, type Cue, type Level } from '../logic/sound/types.ts';
import { el } from './dom.ts';

/** Lo que dura a la vista el consejo de la vibración. */
const ADVICE_MS = 6000;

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
  } });
  paint();
  return ornament;
}

/** El móvil dorado: al cambiarlo se nota una muestra. En «No molestar» no vibra y el navegador no lo dice, así que un consejo lo recuerda. */
function vibrationControl({ level, onLevel }: VolumeOptions): HTMLElement[] {
  // Tocarlo solo lo quita: lo que tapa no se pulsa sin querer.
  const advice: HTMLElement = el('p', { class: 'globo-aviso consejo', role: 'status', 'data-testid': 'vibration-advice', onClick: () => advice.classList.remove('visible') });
  let timer = 0;
  const control = volume('vibration', 'movil', { level, onLevel: (chosen) => {
    onLevel(chosen);
    haptics.play('muestra');
    clearTimeout(timer);
    const shown = chosen !== 'no';
    if (shown) {
      advice.textContent = t('settings.vibration.advice');
      timer = window.setTimeout(() => advice.classList.remove('visible'), ADVICE_MS);
    }
    advice.classList.toggle('visible', shown);
  } }, 'elegir');
  return [control, advice];
}

/** Van envueltos para no contar como botones del panel; el envoltorio no ocupa sitio. El móvil solo sale si puede vibrar. */
export const volumes = ({ sound, music, vibration }: Volumes): HTMLElement =>
  el('span', { class: 'volumenes' },
    volume('sound', 'campana', sound),
    ...(haptics.available ? vibrationControl(vibration) : []),
    volume('music', 'nota', music));
