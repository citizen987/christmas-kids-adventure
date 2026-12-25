/** Arranque: prepara lo común y pasa de los menús a la partida y al revés. */
import { music, sleep, sounds } from '../audio/sounds.ts';
import { game, t, translator } from '../content.ts';
import { pickLanguage } from '../logic/i18n.ts';
import { openStore, SaveManager } from '../logic/save/storage.ts';
import { canGoBack, goBack, keepBackInside } from '../ui/back.ts';
import { el } from '../ui/dom.ts';
import { Overlay } from '../ui/overlay.ts';
import { keepFitting } from '../ui/scale.ts';
import type { AppContext } from './context.ts';
import { debugSpeed, exposeDebug } from './debug.ts';
import { Menus } from './menus.ts';
import { Play } from './play.ts';

export class App {
  constructor(root: HTMLElement) {
    const { store, persistent } = openStore(() => window.localStorage);
    const saves = new SaveManager(store, game);
    const applySettings = () => {
      const { text, language, sound, music: tune } = context.settings.current;
      translator.language = language ?? pickLanguage(navigator.languages, game.languages);
      sounds.level = sound;
      music.level = tune;
      document.documentElement.lang = translator.language;
      document.documentElement.dataset.text = text;
      document.title = t('app.title');
    };
    const context: AppContext = {
      stage: el('div', { class: 'escenario' }),
      layer: el('div', { class: 'capa' }),
      overlay: new Overlay(),
      saves,
      persistent,
      settings: {
        current: saves.loadSettings(),
        change: (settings) => {
          context.settings.current = settings;
          saves.saveSettings(settings);
          applySettings();
        },
      },
    };
    applySettings();
    root.replaceChildren(context.stage, context.layer, context.overlay.root);
    keepFitting(context.layer, context.overlay.root);

    const haste = debugSpeed();
    const play: Play = new Play(context, haste ?? 1, () => menus.showMain());
    const menus = new Menus(context, {
      onContinue: (state) => void play.start(state),
      onNew: (hero, name) => play.startNew(hero, name),
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      play.pause();
      sleep();
    });
    for (const touch of ['pointerup', 'click'] as const) document.addEventListener(touch, () => music.wake(), true);
    window.addEventListener('pagehide', () => play.pause());
    if (haste !== null) exposeDebug(play);
    menus.showMain();
    const { overlay, layer } = context;
    keepBackInside({
      inside: () => overlay.isOpen || play.active || canGoBack(layer),
      onBack: () => {
        if (overlay.isOpen) goBack(overlay.root);
        else if (!play.active) goBack(layer);
        else if (play.session) {
          play.pause();
          sounds.play('pausa');
        }
      },
    });
  }
}
