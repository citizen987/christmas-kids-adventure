/**
 * Ayudas para las pruebas de extremo a extremo. Con `?debug` en la dirección se puede leer
 * el estado, nunca cambiarlo; con `?debug=4` además se camina cuatro veces más rápido.
 */
import { music, sounds } from '../audio/sounds.ts';
import { haptics } from '../haptics/haptics.ts';
import type { Point } from '../logic/types.ts';
import type { Play } from './play.ts';

/** `null` si no se ha pedido. */
export function debugSpeed(): number | null {
  const debug = new URLSearchParams(location.search).get('debug');
  return debug === null ? null : Number(debug) || 1;
}

export function exposeDebug(play: Play): void {
  Object.assign(window, {
    __juego: {
      state: () => (play.session ? structuredClone(play.session.state) : null),
      moving: () => play.session?.moving ?? false,
      characters: () => play.session?.world.characters ?? [],
      items: () => play.session?.itemsInWorld ?? [],
      /** Dibujo de los muebles de un tipo que responden al tocarlos: centro de cada uno. */
      furniture: (type: string) => play.view?.touchable(type) ?? [],
      /** Dibujo en el que está un mueble que se mueve solo. */
      frame: (type: string) => play.view?.frameOf(type),
      /** ¿Falta por enseñar algo que ha cambiado, o está en ello? */
      changing: () => play.view?.changing() ?? false,
      /** Opacidad de los muebles de un tipo: baja en los que tapan al protagonista. */
      alphas: (type: string) => play.view?.alphasOf(type) ?? [],
      /** Estrellas que señalan ahora lo que se puede tocar. */
      sparks: () => play.view?.sparks() ?? 0,
      /** Hacia dónde mira un personaje. */
      facing: (id: string) => play.view?.facingOf(id),
      /** ¿Está dando un saltito? Vale para cualquiera, también el protagonista. */
      hopping: (id: string) => play.view?.hopping(id) ?? false,
      /** ¿Está patinando el protagonista? */
      skating: () => play.view?.skating() ?? false,
      /** Lo que se ha tocado, mientras se va hacia ello. */
      heading: () => play.session?.heading ?? null,
      /** Dónde está el círculo del suelo, mientras se va hacia él. */
      mark: () => play.view?.markAt() ?? null,
      /** ¿Hay algo iluminado porque se va hacia ello? */
      lit: () => play.view?.lit() ?? false,
      /** Dónde está posado el pájaro. */
      bird: () => play.view?.birdAt() ?? null,
      /** Por dónde va quien corre a esconderse, mientras se le ve. */
      fugitive: () => play.view?.fugitiveAt() ?? null,
      /** Camino que se seguiría al tocar un punto, en coordenadas del escenario. */
      route: (p: Point) => play.session?.route({ kind: 'floor', ...p }) ?? [],
      /** ¿Se ve ya quién y qué hay en ese punto? */
      discovered: (p: Point) => play.session?.discovered(p) ?? false,
      /** Dónde está la puerta que señala el camino. */
      beacon: () => play.session?.beacon ?? null,
      /** Lo último que ha sonado de verdad. */
      sounds: () => [...sounds.recent],
      /** Lo último que ha vibrado de verdad. */
      vibrations: () => [...haptics.recent],
      /** Ambientes que se oyen ahora. */
      around: () => sounds.around,
      /** Pieza de música que suena, o `null`. */
      music: () => music.playing,
      screenOf: (p: Point) => play.view?.screenOf(p) ?? null,
    },
  });
}
