/** Lleva los dedos (o el ratón) que tocan un elemento de la página a los gestos del juego. */
import { Gestures, HOLD_MS, type GestureHandlers } from '../logic/view/gestures.ts';

/** Devuelve cómo dejar de escuchar. */
export function listenTouches(element: HTMLElement, handlers: GestureHandlers): () => void {
  const gestures = new Gestures(handlers);
  const stop = new AbortController();
  const on = (type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', listener: (e: PointerEvent) => void) =>
    element.addEventListener(type, listener, { signal: stop.signal });
  const at = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });
  on('pointerdown', (e) => {
    if (e.button !== 0) return;
    // Así se sigue recibiendo el dedo aunque pase por encima de un botón.
    element.setPointerCapture(e.pointerId);
    gestures.down(e.pointerId, at(e), e.timeStamp);
    // Un poco más tarde: los relojes del navegador redondean.
    window.setTimeout(() => gestures.wait(performance.now()), HOLD_MS + 10);
  });
  on('pointermove', (e) => gestures.move(e.pointerId, at(e), e.timeStamp));
  on('pointerup', (e) => gestures.up(e.pointerId, at(e), e.timeStamp));
  on('pointercancel', (e) => gestures.cancel(e.pointerId));
  // Con el dedo quieto, el navegador abriría su menú y se quedaría con el dedo.
  element.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: stop.signal });
  // Un elemento que no atiende a los clics no cuenta para el navegador: le daría el toque al botón más cercano al dedo.
  element.addEventListener('click', () => undefined, { signal: stop.signal });
  return () => stop.abort();
}
