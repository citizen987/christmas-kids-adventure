/** Avisos y preguntas que se ponen encima de todo. */
import { t } from '../../content.ts';
import { button, el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

export function confirmPanel(o: { title: string; text: string; ok: string; onOk: () => void; onCancel: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'confirm' },
    el('div', { class: 'panel carta' },
      el('h2', {}, o.title), el('p', {}, o.text),
      button(t('confirm.cancel'), o.onCancel, 'principal', 'volver'),
      button(o.ok, o.onOk, 'peligro')));
}

export function messagePanel(o: { title: string; text: string; ok: string; character: string; onOk: () => void }): HTMLElement {
  return el('section', { class: 'velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title, 'data-testid': 'message' },
    el('div', { class: 'panel carta' },
      picture(portrait(o.character), 4), el('h2', {}, o.title), el('p', {}, o.text), button(o.ok, o.onOk, 'principal')));
}
