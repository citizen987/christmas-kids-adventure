/** Capa de pausa, confirmaciones y avisos. Mientras hay algo en ella, el juego se detiene. */
import { t } from '../content.ts';
import { confetti } from './confetti.ts';
import { el } from './dom.ts';
import { confirmPanel, messagePanel } from './screens/panels.ts';

export class Overlay {
  readonly root = el('div', { class: 'capa' });

  get isOpen(): boolean {
    return this.root.hasChildNodes();
  }

  show(panel: HTMLElement): void {
    this.root.replaceChildren(panel);
  }

  close(): void {
    this.root.replaceChildren();
  }

  confirm(kind: 'new' | 'restart' | 'delete', onOk: () => void, onCancel?: () => void): void {
    this.show(confirmPanel({
      title: t(`confirm.${kind}.title`), text: t(`confirm.${kind}.text`), ok: t(`confirm.${kind}.ok`),
      onOk: () => { this.close(); onOk(); },
      onCancel: () => { this.close(); onCancel?.(); },
    }));
  }

  /** `party`: con confeti. */
  message({ party, ...o }: { title: string; text: string; ok: string; characters: string[]; party?: boolean }): void {
    this.show(messagePanel({ ...o, onOk: () => this.close() }));
    const paper = party && confetti();
    if (paper) this.root.firstElementChild!.append(paper);
  }
}
