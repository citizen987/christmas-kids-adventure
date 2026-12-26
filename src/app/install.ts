/** Instalar el juego en el móvil, si el navegador lo ofrece. En iPhone solo se puede desde su menú Compartir. */

interface InstallEvent extends Event { prompt(): Promise<unknown> }

export class Install {
  private offer: InstallEvent | null = null;

  constructor(onChange: () => void) {
    window.addEventListener('beforeinstallprompt', (event) => {
      // Lo ofrece el menú del juego, no un aviso encima de la partida.
      event.preventDefault();
      this.offer = event as InstallEvent;
      onChange();
    });
    window.addEventListener('appinstalled', () => { this.offer = null; onChange(); });
  }

  /** Lo que hace el botón, o nada si ahora no se puede. */
  get action(): (() => void) | undefined {
    const { offer } = this;
    // Cada ofrecimiento vale una vez; si se rechaza, el navegador decide cuándo hacer otro.
    return offer ? () => { this.offer = null; void offer.prompt(); } : undefined;
  }
}
