/** Arranca y detiene Phaser. Lo que se ve está en `scene.ts`. */
import * as Phaser from 'phaser';
import type { GameEvent, Session } from '../logic/session.ts';
import type { Point } from '../logic/types.ts';
import { WorldScene } from './scene.ts';
import { viewport } from './viewport.ts';

export interface GameView {
  destroy(): void;
  /** Un punto del escenario en píxeles CSS de la pantalla. */
  screenOf(p: Point): Point;
  /** Centro de los muebles de un tipo que ahora responden al tocarlos. */
  touchable(type: string): Point[];
}

export interface GameOptions {
  parent: HTMLElement;
  session: Session;
  speed: () => number;
  /** Objeto del inventario elegido para usarlo. */
  using: () => string | undefined;
  /** Mientras devuelva `true`, el mundo se queda quieto y no atiende toques. */
  frozen: () => boolean;
  onEvents: (events: GameEvent[]) => void;
}

export function startGame(options: GameOptions): Promise<GameView> {
  return new Promise((resolve, reject) => {
    const view = viewport();
    const scene = new WorldScene(
      options,
      () => resolve({ destroy, screenOf: (p) => scene.screenOf(p), touchable: (type) => scene.furniture.touchable(type) }),
      () => { destroy(); reject(new Error('No se ha podido cargar el atlas')); },
    );
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: options.parent,
      width: view.width,
      height: view.height,
      zoom: view.zoom,
      pixelArt: true,
      roundPixels: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, activePointers: 1 },
      scale: { mode: Phaser.Scale.NONE },
      scene,
    });
    const resize = () => {
      const v = viewport();
      game.scale.setZoom(v.zoom);
      game.scale.resize(v.width, v.height);
    };
    window.addEventListener('resize', resize);
    function destroy() {
      window.removeEventListener('resize', resize);
      game.destroy(true);
    }
  });
}
