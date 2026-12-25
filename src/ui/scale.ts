/** Tamaño de los píxeles dibujados de la interfaz, en píxeles de la página. */
const PIXEL = 2;

/**
 * Hace que cada píxel dibujado ocupe un número entero de píxeles reales. Sin esto, en las
 * pantallas de densidad 2,6 se ven líneas finas en las uniones de los marcos.
 */
export function fitPixels(): void {
  const density = window.devicePixelRatio || 1;
  document.documentElement.style.setProperty('--px', `${Math.max(1, Math.round(PIXEL * density)) / density}px`);
}
