import type { SaveManager, Settings } from '../logic/save/storage.ts';
import type { Overlay } from '../ui/overlay.ts';

/** Lo que comparten los menús y la partida. */
export interface AppContext {
  /** Lienzo del juego. */
  stage: HTMLElement;
  /** Menús o indicadores: siempre uno u otros. */
  layer: HTMLElement;
  overlay: Overlay;
  saves: SaveManager;
  /** `false` si el navegador no deja guardar. */
  persistent: boolean;
  settings: { current: Settings; change: (s: Settings) => void };
}
