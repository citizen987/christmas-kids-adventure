/** Arranque: prepara lo común y pasa de los menús a la partida y al revés. */
import { music, sleep, sounds } from '../audio/sounds.ts';
import { game, t, translator } from '../content.ts';
import { haptics } from '../haptics/haptics.ts';
import { pickLanguage } from '../logic/i18n.ts';
import { openStore, SaveManager } from '../logic/save/storage.ts';
import { canGoBack, goBack, keepBackInside } from '../ui/back.ts';
import { el } from '../ui/dom.ts';
import { Overlay } from '../ui/overlay.ts';
import { keepFitting } from '../ui/scale.ts';
import type { AppContext } from './context.ts';
import { debugSpeed, exposeDebug } from './debug.ts';
import { Install } from './install.ts';
import { Menus } from './menus.ts';
import { Play } from './play.ts';
import { Updates } from './updates.ts';

export class App {
  constructor(root: HTMLElement) {
    const { store, persistent } = openStore(() => window.localStorage);
    const saves = new SaveManager(store, game);
    const applySettings = () => {
      const { text, language, sound, music: tune, vibration } = context.settings.current;
      translator.language = language ?? pickLanguage(navigator.languages, game.languages);
      sounds.level = sound;
      music.level = tune;
      haptics.level = vibration;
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
    const { overlay, layer } = context;
    /** ¿Hay algo de lo que volver, o se está en el menú sin nada abierto? */
    const inside = () => overlay.isOpen || play.active || canGoBack(layer);
    const updates: Updates = new Updates(() => !inside(), () => menus.refresh());
    const install = new Install(() => menus.refresh());
    const play: Play = new Play(context, haste ?? 1, () => menus.showMain());
    const menus = new Menus(context, {
      onContinue: (state) => void play.start(state),
      onNew: (hero, name) => play.startNew(hero, name),
    }, {
      updating: () => updates.downloading,
      onInstall: () => install.action,
      onMain: () => updates.check(),
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return updates.check();
      play.pause();
      sleep();
      haptics.stop();
    });
    for (const touch of ['pointerup', 'click'] as const) document.addEventListener(touch, () => music.wake(), true);
    window.addEventListener('pagehide', () => play.pause());
    if (haste !== null) exposeDebug(play);
    menus.showMain();
    keepBackInside({
      inside,
      onBack: () => {
        if (overlay.isOpen) goBack(overlay.root);
        else if (!play.active) goBack(layer);
        else if (play.session) {
          play.pause();
          sounds.play('pausa');
        }
      },
    });
    // Después de lo que se está viendo: guardar el juego entero no debe retrasarlo.
    window.addEventListener('load', () => void updates.start());
  }
}
