import { t } from '../../content.ts';
import { button, el } from '../dom.ts';

export function pausePanel(o: {
  rooms: string; people: string; onResume: () => void; onRestart: () => void; onExit: () => void;
}): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('pause.title'), 'data-testid': 'pause' },
    el('div', { class: 'panel' },
      el('h2', {}, t('pause.title')),
      el('dl', { class: 'progreso' },
        el('dt', {}, t('pause.rooms')), el('dd', {}, o.rooms),
        el('dt', {}, t('pause.people')), el('dd', {}, o.people)),
      button(t('pause.resume'), o.onResume, 'principal'),
      button(t('pause.restart'), o.onRestart),
      button(t('pause.exit'), o.onExit)));
}
