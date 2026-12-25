/**
 * El botón Atrás del móvil, sin salirse del juego. El navegador solo avisa cuando hay páginas a las
 * que volver, así que se guardan unas cuantas de reserva, todas iguales, mientras haya algo que cerrar.
 */

/** Cuántas veces seguidas se puede pulsar Atrás sin tocar nada entre medias. */
const RESERVE = 4;

const saved = () => Number((history.state as { depth?: number } | null)?.depth) || 0;

/** `inside`: ¿hay algo de lo que volver? Si no, Atrás sale de la página, como en cualquier otra. */
export function keepBackInside({ inside, onBack }: { inside: () => boolean; onBack: () => void }): void {
  let depth = saved();
  /** Se están retirando las de reserva: ese aviso no es de nadie que pulse Atrás. */
  let leaving = false;

  const settle = (touched: boolean) => {
    if (leaving) return;
    if (!inside()) {
      if (depth === 0) return;
      leaving = true;
      history.go(-depth);
      // Las que se añaden sin que nadie toque la pantalla, Chrome se las salta.
    } else if (touched) while (depth < RESERVE) history.pushState({ depth: ++depth }, '');
  };

  window.addEventListener('popstate', () => {
    const before = depth;
    depth = saved();
    if (leaving) {
      leaving = false;
      // Mientras tanto se puede haber tocado un botón.
      return settle(true);
    }
    if (depth < before && inside()) onBack();
    settle(false);
  });
  // Después de lo que haga el botón. Los toques que da el propio juego no cuentan.
  document.addEventListener('click', (e) => { if (e.isTrusted) settle(true); });
  settle(false);
}

const backOf = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-back]');

/** ¿Tiene esa capa un botón de volver? */
export const canGoBack = (root: HTMLElement): boolean => !!backOf(root);

/** Lo mismo que tocarlo, sonido incluido. */
export const goBack = (root: HTMLElement): void => backOf(root)?.click();
