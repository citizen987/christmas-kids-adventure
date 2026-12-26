import { t } from '../../content.ts';
import type { Settings } from '../../logic/save/storage.ts';
import { backButton, button, el } from '../dom.ts';
import { volumes } from '../volume.ts';

export function settingsScreen(o: {
  settings: Settings;
  languages: { id: string; name: string }[];
  /** El que se está viendo, elegido o no. */
  language: string;
  hasSave: boolean; onChange: (s: Settings) => void; onDelete: () => void; onBack: () => void;
}): HTMLElement {
  const settings = { ...o.settings };
  const choice = <K extends keyof Settings>(key: K, current: Settings[K], options: { value: Settings[K]; label: string; lang?: string }[]) => {
    const buttons = options.map(({ value, label, lang }) =>
      el('button', { type: 'button', class: 'opcion', lang, sound: 'elegir', onClick: () => { settings[key] = value; paint(value); o.onChange({ ...settings }); } }, label));
    const paint = (chosen: Settings[K]) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i].value === chosen)));
    paint(current);
    return el('div', { class: 'ajuste', role: 'group', 'aria-label': t(`settings.${key}.label`) },
      el('span', {}, t(`settings.${key}.label`)), el('div', { class: 'grupo' }, ...buttons));
  };
  return el('section', { class: 'pantalla', 'data-testid': 'settings' },
    el('div', { class: 'panel libro' },
      el('h2', {}, t('settings.title')),
      volumes({
        sound: { level: settings.sound, onLevel: (sound) => { settings.sound = sound; o.onChange({ ...settings }); } },
        music: { level: settings.music, onLevel: (music) => { settings.music = music; o.onChange({ ...settings }); } },
        vibration: { level: settings.vibration, onLevel: (vibration) => { settings.vibration = vibration; o.onChange({ ...settings }); } },
      }),
      // Cada idioma con su propio nombre, para encontrarlo aunque no se entienda el resto.
      choice('language', o.language, o.languages.map(({ id, name }) => ({ value: id, label: name, lang: id }))),
      choice('text', settings.text, [{ value: 'normal', label: t('settings.text.normal') }, { value: 'grande', label: t('settings.text.grande') }]),
      choice('speed', settings.speed, [{ value: 'normal', label: t('settings.speed.normal') }, { value: 'rapida', label: t('settings.speed.rapida') }]),
      o.hasSave && button(t('settings.delete'), o.onDelete, 'peligro'),
      backButton(t('settings.back'), o.onBack, 'principal')));
}
