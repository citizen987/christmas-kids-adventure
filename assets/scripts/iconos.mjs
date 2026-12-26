/** Iconos del juego: el Pelusón en una noche roja, sobre la nieve. */
import { Lienzo, ruido } from './lienzo.mjs';
import { POSTURAS } from './personajes/posturas.mjs';

/** De arriba abajo. */
const CIELO = ['#8e1f33', '#a3222f', '#b52a36', '#c8323c', '#d6444a'];
const NIEVE = ['#ffffff', '#e6eefb', '#c9d8f2'];

/** `punto`: lo que mide cada píxel dibujado. El Pelusón va centrado, con los pies en la nieve. */
function icono(hoja, lado, punto) {
  const [w, h] = [hoja.w / POSTURAS, hoja.h / 3];
  const n = Math.ceil(lado / punto);
  const [x0, y0] = [Math.round((n - w) / 2), Math.round((n - h) / 2)];
  const c = new Lienzo(n, n);
  const suelo = y0 + h - 8;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const borde = suelo + Math.round(2 * Math.sin(x / 6 + 1));
    // Entre dos tonos, tramado: sin rayas.
    const tono = (y / borde) * (CIELO.length - 1) + ((x + y) % 2 ? 0.25 : -0.25);
    c.px(x, y, y < borde ? CIELO[Math.max(0, Math.min(CIELO.length - 1, Math.round(tono)))] : NIEVE[Math.min(2, Math.floor((y - borde) / 4))]);
    if (y < borde - 2 && ruido(x, y, 11) > 0.982) c.px(x, y, '#ffe9e4');
  }
  c.ellipse(n / 2, y0 + h - 2, 11, 2.5, '#9db4dc');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * hoja.w + x) * 4;
    if (hoja.data[o + 3] > 200) c.data.set(hoja.data.subarray(o, o + 4), ((y0 + y) * n + x0 + x) * 4);
  }
  const grande = new Lienzo(lado, lado);
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const o = (Math.floor(y / punto) * n + Math.floor(x / punto)) * 4;
    grande.data.set(c.data.subarray(o, o + 4), (y * lado + x) * 4);
  }
  return grande;
}

export const iconos = (peluson) => ({
  icono: icono(peluson, 192, 5),
  'icono-512': icono(peluson, 512, 13),
  // Android lo recorta en círculo: el dibujo cabe en el 80 % del centro.
  'icono-recortable': icono(peluson, 512, 9),
  'icono-iphone': icono(peluson, 180, 4),
});
