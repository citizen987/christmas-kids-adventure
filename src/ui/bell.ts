/** Campanita que cambia el volumen de los sonidos: normal, suave o nada. Va en el lazo de una página del libro. */
import { t } from '../content.ts';
import { LEVELS, type Level } from '../logic/sound/types.ts';
import { el } from './dom.ts';

export interface BellOptions { level: Level; onLevel: (level: Level) => void }

export function soundBell({ level, onLevel }: BellOptions): HTMLElement {
  let current = level;
  const paint = () => {
    bell.dataset.level = current;
    bell.setAttribute('aria-label', `${t('settings.sound.label')}: ${t(`settings.sound.${current}`)}`);
  };
  const bell = el('button', { type: 'button', class: 'campana', sound: 'campana', 'data-testid': 'bell', onClick: () => {
    current = LEVELS[(LEVELS.indexOf(current) + 1) % LEVELS.length];
    paint();
    onLevel(current);
  } });
  paint();
  // Envuelta, para no contar como un botón más del panel. El envoltorio no ocupa sitio.
  return el('span', {}, bell);
}
