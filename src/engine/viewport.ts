/** Píxeles del escenario que se ven, más o menos, en el lado corto de la pantalla. */
const SHORT_SIDE = 215;

/** Lienzo de pocos píxeles, ampliado un número entero de píxeles físicos: nítido y barato. */
export function viewport() {
  const dpr = window.devicePixelRatio || 1;
  const { innerWidth: w, innerHeight: h } = window;
  const scale = Math.max(1, Math.round((Math.min(w, h) * dpr) / SHORT_SIDE));
  return { width: Math.ceil((w * dpr) / scale), height: Math.ceil((h * dpr) / scale), zoom: scale / dpr };
}
