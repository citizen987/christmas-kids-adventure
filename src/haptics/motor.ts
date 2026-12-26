/** El motor de vibración del móvil, a través del navegador. Para usar otro basta con cumplir `Motor`. */
export interface Motor {
  /** Si no, ni se ofrece el ajuste. En iPhone ningún navegador deja vibrar. */
  readonly available: boolean;
  /** Devuelve si ha podido. */
  run(pulses: number[]): boolean;
  stop(): void;
}

export const browserMotor: Motor = {
  // Un ordenador también dice que sabe vibrar: se mira además que haya pantalla táctil.
  available: 'vibrate' in navigator && matchMedia('(any-pointer: coarse)').matches,
  // Antes del primer toque el navegador no deja, y lo cuenta como error en la consola.
  run: (pulses) => !document.hidden && navigator.userActivation?.hasBeenActive !== false && navigator.vibrate(pulses),
  stop: () => { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(0); },
};
