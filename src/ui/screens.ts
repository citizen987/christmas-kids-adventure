/** Menús y paneles. Cada función devuelve un elemento; quien llama decide cuándo mostrarlo. */
import { map, t } from '../content';
import type { Settings } from '../logic/storage';
import { DEFAULT_NAMES, MAX_NAME_LENGTH, type GameState } from '../logic/state';
import { HEROES, type HeroId } from '../logic/types';
import { button, el, picture } from './dom';

export function menuScreen(o: {
  save: GameState | null; damaged: boolean; persistent: boolean;
  onContinue: () => void; onNew: () => void; onSettings: () => void;
}): HTMLElement {
  return el('section', { class: 'pantalla menu', 'data-testid': 'menu' },
    el('div', { class: 'portada' },
      el('h1', {}, t('app.title')),
      el('p', { class: 'lema' }, t('app.subtitle')),
      el('div', { class: 'reparto' },
        picture('personaje/aleix/down/0', 4), picture('personaje/peluson/down/0', 5), picture('personaje/nora/down/0', 4))),
    el('div', { class: 'opciones' },
      o.damaged && el('p', { class: 'aviso' }, t('menu.damaged')),
      !o.persistent && el('p', { class: 'aviso' }, t('menu.noStorage')),
      o.save && button(t('menu.continue'), o.onContinue, 'principal'),
      o.save && el('p', { class: 'detalle' }, t('menu.continueInfo', { name: o.save.heroName, rooms: o.save.visitedRooms.length, total: map.rooms.length })),
      button(t('menu.new'), o.onNew, o.save ? '' : 'principal'),
      button(t('menu.settings'), o.onSettings),
      el('p', { class: 'detalle' }, t('menu.version', { version: __APP_VERSION__ }))));
}

export function heroScreen(o: { onStart: (hero: HeroId, name: string) => void; onBack: () => void }): HTMLElement {
  let selected: HeroId = 'aleix';
  const input = el('input', {
    type: 'text', id: 'nombre', maxlength: MAX_NAME_LENGTH, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done',
  });
  input.value = DEFAULT_NAMES[selected];
  const options = HEROES.map((hero) =>
    el('button', { type: 'button', class: 'protagonista', 'data-testid': `hero-${hero}`, onClick: () => select(hero) },
      picture(`personaje/${hero}/down/0`, 5), DEFAULT_NAMES[hero]));
  const select = (hero: HeroId) => {
    // Un nombre ya escrito a mano se conserva al cambiar de personaje.
    if (input.value.trim() === '' || input.value === DEFAULT_NAMES[selected]) input.value = DEFAULT_NAMES[hero];
    selected = hero;
    options.forEach((b, i) => b.setAttribute('aria-pressed', String(HEROES[i] === hero)));
  };
  select(selected);
  const form = el('form', { class: 'panel' },
    el('h2', {}, t('hero.title')),
    el('div', { class: 'protagonistas' }, ...options),
    el('label', { for: 'nombre' }, t('hero.name')), input,
    el('button', { type: 'submit', class: 'boton principal' }, t('hero.start')),
    button(t('hero.back'), o.onBack));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    input.blur();
    o.onStart(selected, input.value);
  });
  return el('section', { class: 'pantalla', 'data-testid': 'hero' }, form);
}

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
    return el('div', { class: 'ajuste', role: 'group', 'aria-label': t(`settings.${key}`) },
      el('span', {}, t(`settings.${key}`)), el('div', { class: 'grupo' }, ...buttons));
  };
  return el('section', { class: 'pantalla', 'data-testid': 'settings' },
    el('div', { class: 'panel' },
      el('h2', {}, t('settings.title')),
      choice('text', ['normal', 'grande']),
      choice('speed', ['normal', 'rapida']),
      o.hasSave && button(t('settings.delete'), o.onDelete, 'peligro'),
      button(t('settings.back'), o.onBack, 'principal')));
}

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

export function confirmPanel(o: { title: string; text: string; ok: string; onOk: () => void; onCancel: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'confirm' },
    el('div', { class: 'panel' },
      el('h2', {}, o.title), el('p', {}, o.text),
      button(t('confirm.cancel'), o.onCancel, 'principal'),
      button(o.ok, o.onOk, 'peligro')));
}

export function messagePanel(o: { title: string; text: string; ok: string; art: string; onOk: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'message' },
    el('div', { class: 'panel' },
      picture(o.art, 4), el('h2', {}, o.title), el('p', {}, o.text), button(o.ok, o.onOk, 'principal')));
}
