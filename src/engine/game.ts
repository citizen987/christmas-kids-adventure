/** Arranca y detiene Phaser. Lo que se ve está en `scene.ts`. */
import * as Phaser from 'phaser';
import type { GameEvent, Session } from '../logic/session.ts';
import type { Facing, Point } from '../logic/types.ts';
import { firstCanvas } from './lens.ts';
import { WorldScene } from './scene.ts';

export interface GameView {
  destroy(): void;
  /** Pasa de ver el escenario de cerca a verlo de lejos, y al revés. */
  toggleFar(): void;
  /** Un punto del escenario en píxeles CSS de la pantalla. */
  screenOf(p: Point): Point;
  /** Centro de los muebles de un tipo que ahora responden al tocarlos. */
  touchable(type: string): Point[];
  /** Estrellas que señalan ahora lo que se puede tocar. */
  sparks(): number;
  /** Vuelve a mirar qué puerta hay que señalar. */
  refreshBeacon(): void;
  /** Dibujo en el que está un mueble que se mueve solo. */
  frameOf(type: string): number | undefined;
  alphasOf(type: string): number[];
  /** ¿Falta por enseñar algo que ha cambiado, o está en ello? */
  changing(): boolean;
  /** Hacia dónde mira un personaje. */
  facingOf(id: string): Facing | undefined;
  /** Dónde está el círculo del suelo, mientras se va hacia él. */
  markAt(): Point | undefined;
  /** ¿Hay algo iluminado porque se va hacia ello? */
  lit(): boolean;
  /** ¿Está dando un saltito un personaje? */
  hopping(id: string): boolean;
  /** ¿Está patinando el protagonista? */
  skating(): boolean;
  /** Dónde está posado el pájaro, si lo está. */
  birdAt(): Point | undefined;
  fugitiveAt(): Point | undefined;
}

/** Gestos que no son tocar. */
export type LookGesture = 'drag' | 'pinch' | 'hold';

export interface GameOptions {
  parent: HTMLElement;
  session: Session;
  speed: () => number;
  /** Objeto del inventario elegido para usarlo. */
  using: () => string | undefined;
  /** Quien está diciendo una frase en este momento. */
  speaking: () => string | undefined;
  /** Píxeles de la página que tapa la interfaz por abajo. */
  covered: () => number;
  /** Mientras devuelva `true`, nadie anda ni se atienden toques, pero el ambiente sigue. */
  frozen: () => boolean;
  /** Mientras devuelva `true`, no se mueve nada. */
  paused: () => boolean;
  onEvents: (events: GameEvent[]) => void;
  /** La vista se ha alejado o acercado, a petición o por su cuenta. */
  onFar: (far: boolean) => void;
  /** Se está haciendo un gesto. */
  onGesture: (gesture: LookGesture) => void;
}

export function startGame(options: GameOptions): Promise<GameView> {
  return new Promise((resolve, reject) => {
    const { world } = options.session;
    const view = firstCanvas({ w: world.width, h: world.height });
    const scene = new WorldScene(
      options,
      () => resolve({ destroy, toggleFar, refreshBeacon: () => scene.beacon.refresh(), screenOf: (p) => scene.lens.screenOf(p), touchable: (type) => scene.furniture.touchable(type), frameOf: (type) => scene.ambient.frameOf(type), changing: () => scene.changing, alphasOf: (type) => scene.furniture.alphasOf(type), facingOf: (id) => scene.facingOf(id), lit: () => scene.goal.lit, markAt: () => scene.goal.marked, hopping: (id) => scene.hopping(id), skating: () => scene.skating, birdAt: () => scene.robin.bird.perch && { ...scene.robin.bird.at }, fugitiveAt: () => scene.fugitives.filter((f) => f.visible).map((f) => ({ ...f.runaway.at }))[0], sparks: () => scene.sparks.count }),
      () => { destroy(); reject(new Error('No se ha podido cargar el atlas')); },
    );
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: options.parent,
      ...view,
      pixelArt: true,
      roundPixels: true,
      banner: false,
      audio: { noAudio: true },
      // Los toques los recoge `touch.ts`.
      input: { keyboard: false, mouse: false, touch: false },
      scale: { mode: Phaser.Scale.NONE },
      scene,
    });
    const resize = () => scene.lens?.resize();
    const toggleFar = () => { if (!options.frozen()) scene.lens.far = !scene.lens.far; };
    window.addEventListener('resize', resize);
    function destroy() {
      window.removeEventListener('resize', resize);
      scene.soundscape?.quiet();
      game.destroy(true);
    }
  });
}
