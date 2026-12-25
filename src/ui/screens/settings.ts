import { t } from '../../content.ts';
import type { Settings } from '../../logic/save/storage.ts';
import { button, el } from '../dom.ts';

export function settingsScreen(o: {
  settings: Settings; hasSave: boolean; onChange: (s: Settings) => void; onDelete: () => void; onBack: () => void;
}): HTMLElement {
  const settings = { ...o.settings };
  const choice = <K extends keyof Settings>(key: K, values: Settings[K][]) => {
    const buttons = values.map((value) =>
      el('button', { type: 'button', class: 'opcion', onClick: () => { settings[key] = value; paint(); o.onChange({ ...settings }); } },
        t(`settings.${key}.${value}`)));
    const paint = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(values[i] === settings[key])));
    paint();
    return el('div', { class: 'ajuste', role: 'group', 'aria-label': t(`settings.${key}.label`) },
      el('span', {}, t(`settings.${key}.label`)), el('div', { class: 'grupo' }, ...buttons));
  };
  return el('section', { class: 'pantalla', 'data-testid': 'settings' },
    el('div', { class: 'panel' },
      el('h2', {}, t('settings.title')),
      choice('text', ['normal', 'grande']),
      choice('speed', ['normal', 'rapida']),
      o.hasSave && button(t('settings.delete'), o.onDelete, 'peligro'),
      button(t('settings.back'), o.onBack, 'principal')));
}
