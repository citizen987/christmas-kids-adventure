import { t } from '../../content.ts';
import type { Count } from '../../logic/save/state.ts';
import { soundBell, type BellOptions } from '../bell.ts';
import { button, el } from '../dom.ts';

/** Un renglón con su cuenta y su barra. */
const row = (label: string, { done, total }: Count) => el('div', {},
  el('dt', {}, label), el('dd', {}, `${done} / ${total}`),
  el('dd', { class: 'barra', 'aria-hidden': 'true', style: `--parte: ${done / total}` }));

export function pausePanel(o: {
  rooms: Count; people: Count; collections: (Count & { id: string })[];
  /** Sin él, no falta nada. */
  onPending?: () => void;
  sound: BellOptions;
  onResume: () => void; onRestart: () => void; onExit: () => void;
}): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('pause.title'), 'data-testid': 'pause' },
    el('div', { class: 'panel libro' },
      el('h2', {}, t('pause.title')),
      soundBell(o.sound),
      el('dl', { class: 'progreso' },
        row(t('pause.rooms'), o.rooms), row(t('pause.people'), o.people),
        ...o.collections.map((c) => row(t(`collection.${c.id}`), c))),
      button(t('pause.resume'), o.onResume, 'principal'),
      el('div', { class: 'secundarios' },
        o.onPending && button(t('pause.pending'), o.onPending),
        button(t('pause.restart'), o.onRestart),
        button(t('pause.exit'), o.onExit, '', 'volver'))));
}
