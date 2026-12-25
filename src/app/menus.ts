/** Menú principal, elección de protagonista y ajustes. */
import { music } from '../audio/sounds.ts';
import { game, translator } from '../content.ts';
import type { GameState } from '../logic/save/state.ts';
import { heroScreen } from '../ui/screens/hero.ts';
import { menuScreen } from '../ui/screens/menu.ts';
import { settingsScreen } from '../ui/screens/settings.ts';
import type { AppContext } from './context.ts';

export class Menus {
  constructor(
    private readonly app: AppContext,
    private readonly on: { onContinue: (state: GameState) => void; onNew: (hero: string, name: string) => void },
  ) {}

  showMain(): void {
    const { saves, overlay, layer, persistent } = this.app;
    const loaded = saves.load();
    const save = loaded.status === 'ok' ? loaded.state : null;
    overlay.close();
    music.play('menu');
    layer.replaceChildren(menuScreen({
      save, damaged: loaded.status === 'damaged', persistent,
      totalRooms: game.content.map.rooms.length,
      cover: game.content.cover,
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
