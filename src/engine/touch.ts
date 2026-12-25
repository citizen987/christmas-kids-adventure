/** Lleva los dedos (o el ratón) que tocan un elemento de la página a los gestos del juego. */
import { Gestures, type GestureHandlers } from '../logic/view/gestures.ts';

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
  });
  on('pointermove', (e) => gestures.move(e.pointerId, at(e), e.timeStamp));
  on('pointerup', (e) => gestures.up(e.pointerId, at(e), e.timeStamp));
  on('pointercancel', (e) => gestures.cancel(e.pointerId));
  // Sin esto, el navegador da por pulsado también el botón más cercano al dedo.
  for (const type of ['touchstart', 'touchend'] as const) element.addEventListener(type, (e) => { if (e.cancelable) e.preventDefault(); }, { signal: stop.signal, passive: false });
  return () => stop.abort();
}
