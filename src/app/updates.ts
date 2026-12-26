/**
 * Versiones nuevas: `sw.js` las baja por detrás y avisa cuando están enteras. La página se recarga
 * entonces, pero solo si no hay nada a medias.
 */

/** Margen para que quien iba a tocar algo lo toque antes. */
const CALM = 600;

/** Por qué versión se ha recargado ya: pase lo que pase, una vez por cada una y nunca en bucle. */
const KEY = 'christmas-kids-adventure:recargada';
const remembered = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
const remember = (build: string) => { try { sessionStorage.setItem(KEY, build); } catch { /* Sin memoria, se confía en el número de versión. */ } };

export class Updates {
  /** Se está bajando una versión nueva. */
  downloading = false;
  private ready = false;
  private next = '';
  private timer = 0;
  private registration: ServiceWorkerRegistration | undefined;

  /** `idle`: ¿se puede recargar sin estropear nada? */
  constructor(private readonly idle: () => boolean, private readonly onChange: () => void) {}

  async start(): Promise<void> {
    if (!import.meta.env.PROD || !__OFFLINE__ || !('serviceWorker' in navigator)) return;
    const { serviceWorker } = navigator;
    serviceWorker.addEventListener('message', ({ data }: MessageEvent<{ build?: string }>) => {
      if (!data.build || data.build === __BUILD__ || data.build === remembered()) return;
      this.ready = true;
      this.next = data.build;
      this.settle();
    });
    serviceWorker.startMessages();
    try {
      // Que lo compare siempre con el publicado, no con una copia del navegador.
      const registration = await serviceWorker.register('./sw.js', { updateViaCache: 'none' }) as ServiceWorkerRegistration | undefined;
      if (!registration) return;
      this.registration = registration;
      registration.addEventListener('updatefound', () => this.follow(registration.installing));
      this.follow(registration.installing);
    } catch {
      // Sin guardar en el móvil se juega igual, con conexión.
    }
  }

  /** Al volver al menú o a la aplicación. El navegador por su cuenta solo mira al abrir la página. */
  check(): void {
    if (navigator.onLine) this.registration?.update().catch(() => {});
    this.settle();
  }

  private follow(worker: ServiceWorker | null): void {
    // La primera vez no es una versión nueva: es la que se está viendo.
    if (!worker || !navigator.serviceWorker.controller) return;
    const watch = () => {
      const downloading = worker.state === 'installing';
      if (downloading === this.downloading) return;
      this.downloading = downloading;
      this.onChange();
    };
    worker.addEventListener('statechange', watch);
    watch();
  }

  private settle(): void {
    clearTimeout(this.timer);
    if (this.ready) this.timer = window.setTimeout(() => this.idle() && this.reload(), CALM);
  }

  private reload(): void {
    remember(this.next);
    location.reload();
  }
}
