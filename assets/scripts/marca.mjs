/** Adónde va el protagonista: un círculo de luz en el suelo, y la onda que sale del dedo. */
import { Lienzo } from './lienzo.mjs';

/** La misma luz que rodea lo que se toca (`src/engine/glow.ts`), con una línea más viva para que se vea en la nieve. */
const LUZ = '#ffd678';
const LINEA = '#ffc93c';
/** Opacidad a uno, dos… píxeles de la línea. */
const HALO = [0.3, 0.12];
/** La del interior: se ve el suelo a través. */
const DENTRO = 0.4;
/** El suelo se ve inclinado. */
const CAIDA = 0.56;

/** Un aro de `rx` de radio. `halo`: con luz alrededor y por dentro. */
const aro = (rx, color, halo = []) => {
  const ry = rx * CAIDA;
  const margen = halo.length + 1;
  const c = new Lienzo((Math.ceil(rx) + margen) * 2 + 1, (Math.ceil(ry) + margen) * 2 + 1);
  const [cx, cy] = [(c.w - 1) / 2, (c.h - 1) / 2];
  const linea = [];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry <= 0.6) linea.push([x, y]);
  }
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const d = Math.round(Math.min(...linea.map(([i, j]) => Math.hypot(x - i, y - j))));
    if (d === 0) c.px(x, y, color);
    else if (halo.length && Math.hypot((x - cx) / rx, (y - cy) / ry) < 1) c.px(x, y, LUZ, Math.round(255 * DENTRO));
    else if (halo[d - 1]) c.px(x, y, LUZ, Math.round(255 * halo[d - 1]));
  }
  return c;
};

export const marcas = () => ({
  /** Se abre en tres dibujos. */
  ...Object.fromEntries([3, 5, 7].map((r, i) => [`marca_${i + 1}`, aro(r, LINEA, HALO)])),
  ...Object.fromEntries([6, 9, 11, 13].map((r, i) => [`onda_${i + 1}`, aro(r, '#ffd766')])),
});
