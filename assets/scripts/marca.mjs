/** Adónde va el protagonista: una corona de Navidad tumbada en el suelo, y la onda que sale del dedo. */
import { Lienzo } from './lienzo.mjs';
import { P } from './paleta.mjs';
import { M, dibujo, esfera } from './volumen.mjs';

const W = 30;
const H = 20;
const [CX, CY] = [14.5, 9];
/** Encendida y apagada. */
const LUCES = [['#ff6450', M.rojo[1]], ['#ffd84a', M.oro[1]], ['#6cc4ff', M.azul[1]], ['#ffd84a', M.oro[1]]];

/** Una vuelta en `n` puntos, de atrás hacia delante: lo cercano tapa a lo lejano. */
const vuelta = (n, rx, ry, desde = 0) => Array.from({ length: n }, (_, i) => {
  const a = desde + (i / n) * Math.PI * 2;
  return { i, x: CX + Math.cos(a) * rx, y: CY + Math.sin(a) * ry };
}).sort((a, b) => a.y - b.y);

/** `encendidas`: qué mitad de las luces brilla. */
const corona = (rx, ry, grosor, encendidas) => dibujo(W, H, (c) => {
  for (const { x, y } of vuelta(18, rx, ry)) esfera(c, x, y, grosor, grosor * 0.85, M.verde);
  // Agujas sueltas, para que no parezca un aro liso.
  for (const { i, x, y } of vuelta(18, rx + 0.6, ry + 0.4, 0.17)) c.px(x, y - 1, M.verde[i % 2 ? 5 : 2]);
  if (grosor < 2) return;
  for (const { i, x, y } of vuelta(8, rx, ry, Math.PI / 8)) {
    const color = LUCES[i % 4];
    const viva = i % 2 === encendidas;
    c.rect(Math.round(x), Math.round(y) - 1, 2, 2, color[viva ? 0 : 1]);
    if (viva) c.px(Math.round(x), Math.round(y) - 1, P.blanco);
  }
  // Lazo, delante.
  const [x, y] = [Math.round(CX), Math.round(CY + ry)];
  esfera(c, x - 2.2, y, 2, 1.6, M.rojo); esfera(c, x + 2.8, y, 2, 1.6, M.rojo);
  c.rect(x, y - 1, 1, 2, M.rojo[5]).px(x - 1, y + 2, M.rojo[3]).px(x + 1, y + 2, M.rojo[3]);
});

/** Aro fino que se abre desde el dedo. */
const onda = (rx) => {
  const ry = rx * 0.58;
  const c = new Lienzo(Math.ceil(rx) * 2 + 3, Math.ceil(ry) * 2 + 3);
  const [cx, cy] = [(c.w - 1) / 2, (c.h - 1) / 2];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const d = (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * ry;
    if (Math.abs(d) <= 0.62) c.px(x, y, '#ffd766');
  }
  return c;
};

export const marcas = () => ({
  /** Se abre en dos dibujos; los dos últimos son las luces al parpadear. */
  marca_1: corona(3.5, 2, 1.3, 0),
  marca_2: corona(7.5, 4, 1.7, 0),
  marca_3: corona(10.5, 5.6, 2.1, 0),
  marca_4: corona(10.5, 5.6, 2.1, 1),
  ...Object.fromEntries([7, 12, 16, 19].map((r, i) => [`onda_${i + 1}`, onda(r)])),
});
