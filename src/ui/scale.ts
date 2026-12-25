/** Tamaño de los dibujos y la letra de la interfaz: nítidos y sin que haya que desplazar ninguna pantalla. */

/** Lo que mide un píxel dibujado, en píxeles de la página. */
const PIXEL = 2;
/** Hasta dónde se puede encoger una pantalla para que quepa. Por debajo no se leería. */
const SMALLEST = 1.3;

/**
 * Cada píxel dibujado ocupa un número entero de píxeles reales. Sin esto, en las pantallas
 * de densidad 2,6 se ven líneas finas en las uniones de los marcos.
 */
const step = () => (window.devicePixelRatio >= 2 ? 1 / window.devicePixelRatio : 0.25);
const natural = () => Math.round(PIXEL / step()) * step();

const setPixel = (node: HTMLElement, size: number) => node.style.setProperty('--px', `${size}px`);

/** Encoge la pantalla, dibujos y letra a la vez, hasta que quepa entera. */
function fit(screen: HTMLElement): void {
  // Con el teclado abierto queda media pantalla: encoger mientras se escribe marearía.
  if (screen.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement) return;
  let size = natural();
  setPixel(screen, size);
  while (screen.scrollHeight > screen.clientHeight && size - step() >= SMALLEST) setPixel(screen, size -= step());
}

/** Vigila las capas y ajusta cada pantalla al aparecer, al cambiar su contenido y al girar el móvil. */
export function keepFitting(...layers: HTMLElement[]): void {
  const screens = () => layers.flatMap((layer) => [...layer.querySelectorAll<HTMLElement>(':scope > .pantalla, :scope > .velo')]);
  const fitAll = () => screens().forEach(fit);
  const sizes = new ResizeObserver(fitAll);
  const watch = () => {
    sizes.disconnect();
    for (const screen of screens()) for (const node of [screen, ...screen.children]) sizes.observe(node);
    fitAll();
  };
  const update = () => { setPixel(document.documentElement, natural()); fitAll(); };
  for (const layer of layers) new MutationObserver(watch).observe(layer, { childList: true });
  window.addEventListener('resize', update);
  document.addEventListener('focusout', () => requestAnimationFrame(fitAll));
  update();
}
