import { t } from '../../content.ts';
import type { GameState } from '../../logic/save/state.ts';
import { button, el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

export function menuScreen(o: {
  save: GameState | null; damaged: boolean; persistent: boolean; totalRooms: number;
  /** Personajes de la portada. */
  cover: string[];
  /** Se está bajando una versión nueva. */
  updating: boolean;
  /** Sin él, ahora no se puede instalar. */
  onInstall?: () => void;
  onContinue: () => void; onNew: () => void; onSettings: () => void;
}): HTMLElement {
  return el('section', { class: 'pantalla menu', 'data-testid': 'menu' },
    el('div', { class: 'portada' },
      el('h1', {}, t('app.title')),
      el('p', { class: 'lema' }, t('app.subtitle')),
      el('div', { class: 'reparto' },
        ...o.cover.map((id) => picture(portrait(id), 4)))),
    el('div', { class: 'opciones' },
      o.damaged && el('p', { class: 'aviso' }, t('menu.damaged')),
      !o.persistent && el('p', { class: 'aviso' }, t('menu.noStorage')),
      o.save && button(t('menu.continue'), o.onContinue, 'principal'),
      o.save && el('p', { class: 'detalle' }, t('menu.continueInfo', { name: o.save.heroName, rooms: o.save.visitedRooms.length, total: o.totalRooms })),
      button(t('menu.new'), o.onNew, o.save ? '' : 'principal'),
      o.onInstall ? el('div', { class: 'pareja' }, button(t('menu.settings'), o.onSettings), button(t('menu.install'), o.onInstall)) : button(t('menu.settings'), o.onSettings),
      el('p', { class: 'detalle' }, o.updating ? t('menu.updating') : t('menu.version', { version: __APP_VERSION__ }))));
}
