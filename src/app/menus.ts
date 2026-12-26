/** Menú principal, elección de protagonista y ajustes. */
import { music } from '../audio/sounds.ts';
import { game, translator } from '../content.ts';
import type { GameState } from '../logic/save/state.ts';
import { heroScreen } from '../ui/screens/hero.ts';
import { menuScreen } from '../ui/screens/menu.ts';
import { settingsScreen } from '../ui/screens/settings.ts';
import type { AppContext } from './context.ts';

export class Menus {
  private main: HTMLElement | null = null;

  constructor(
    private readonly app: AppContext,
    private readonly on: { onContinue: (state: GameState) => void; onNew: (hero: string, name: string) => void },
    private readonly extras: { updating: () => boolean; onInstall: () => (() => void) | undefined; onMain: () => void },
  ) {}

  /** Lo que ofrece el menú ha cambiado. En otra pantalla, ya saldrá al volver. */
  refresh(): void {
    if (this.main?.isConnected) this.paintMain();
  }

  showMain(): void {
    this.app.overlay.close();
    music.play('menu');
    this.paintMain();
    this.extras.onMain();
  }

  private paintMain(): void {
    const { saves, overlay, layer, persistent } = this.app;
    const loaded = saves.load();
    const save = loaded.status === 'ok' ? loaded.state : null;
    const install = this.extras.onInstall();
    layer.replaceChildren(this.main = menuScreen({
      save, damaged: loaded.status === 'damaged', persistent,
      totalRooms: game.content.map.rooms.length,
      cover: game.content.cover,
      updating: this.extras.updating(),
      ...(install && { onInstall: () => { install(); this.refresh(); } }),
      onContinue: () => save && this.on.onContinue(save),
      onNew: () => {
        if (!save) return this.showHeroes();
        overlay.confirm('new', () => this.showHeroes());
      },
      onSettings: () => this.showSettings(),
    }));
  }

  private showHeroes(): void {
    this.app.layer.replaceChildren(heroScreen({
      heroes: game.heroes.map((id) => ({ id, name: game.defaultName(id) })),
      // La partida anterior solo se sustituye aquí: volver atrás no borra nada.
      onStart: this.on.onNew,
      onBack: () => this.showMain(),
    }));
  }

  private showSettings(): void {
    const { saves, overlay, layer, settings } = this.app;
    layer.replaceChildren(settingsScreen({
      settings: settings.current,
      languages: game.content.languages,
      language: translator.language,
      hasSave: saves.load().status !== 'empty',
      onChange: (changed) => {
        const before = translator.language;
        settings.change(changed);
        if (translator.language !== before) this.showSettings();
      },
      onDelete: () => overlay.confirm('delete', () => { saves.clear(); this.showSettings(); }),
      onBack: () => this.showMain(),
    }));
  }
}
