/** Avisos y preguntas que se ponen encima de todo. */
import { t } from '../../content.ts';
import { backButton, button, el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

export function confirmPanel(o: { title: string; text: string; ok: string; onOk: () => void; onCancel: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'confirm' },
    el('div', { class: 'panel carta' },
      el('h2', {}, o.title), el('p', {}, o.text),
      backButton(t('confirm.cancel'), o.onCancel, 'principal'),
      button(o.ok, o.onOk, 'peligro')));
}

export function messagePanel(o: { title: string; text: string; ok: string; characters: string[]; onOk: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'message' },
    el('div', { class: 'panel carta' },
      o.characters.length > 1 ? el('div', { class: 'foto' }, ...o.characters.map((c) => picture(portrait(c), 2))) : picture(portrait(o.characters[0]), 4), el('h2', {}, o.title), el('p', {}, o.text), backButton(o.ok, o.onOk, 'principal', 'principal')));
}
