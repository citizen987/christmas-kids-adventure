/** La salida de audio del navegador. La comparten los sonidos y la música. */
export class Device {
  context: AudioContext | null = null;

  /** El audio se abre con el primer toque: antes, los navegadores no lo permiten. */
  open(): AudioContext | null {
    if (this.context || !('AudioContext' in window) || navigator.userActivation?.hasBeenActive === false) return this.context;
    try {
      // En iPhone: respeta el interruptor de silencio y no corta la música que ya suene.
      const { audioSession } = navigator as { audioSession?: { type: string } };
      if (audioSession) audioSession.type = 'ambient';
      this.context = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      // Sin audio disponible: se juega en silencio.
    }
    return this.context;
  }

  /** Al cambiar de app. El siguiente toque lo despierta. */
  sleep(): void {
    if (this.context?.state === 'running') this.context.suspend().catch(() => {});
  }
}
