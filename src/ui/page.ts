/** Que el navegador no amplíe la página: los gestos son del juego. */
export function keepPageStill(): void {
  // Safari no hace caso de `user-scalable` y tiene su propio aviso para el pellizco.
  for (const type of ['gesturestart', 'gesturechange']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
