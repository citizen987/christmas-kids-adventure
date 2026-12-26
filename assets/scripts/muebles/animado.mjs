/**
 * Lo que se mueve en los muebles: fuego, velas, vapor, luces y péndulo.
 * Un mueble animado son ocho dibujos en bucle, o más si la repetición se notaría. El primero es el mueble quieto, y los demás van en `cuadros`.
 */
import { Lienzo } from '../lienzo.mjs';

export const FOTOGRAMAS = 8;
const VUELTA = Math.PI * 2;

/** `pinta(copia, n, a)` dibuja encima lo que se mueve. `a` es el ángulo del bucle: con múltiplos enteros, el último enlaza con el primero. */
export function animar(base, pinta, total = FOTOGRAMAS) {
  const cuadros = Array.from({ length: total }, (_, n) => {
    const c = new Lienzo(base.w, base.h);
    c.data.set(base.data);
    pinta(c, n, (n / total) * VUELTA);
    return c;
  });
  return Object.assign(cuadros[0], { cuadros: [...cuadros] });
}

/** Todos los dibujos seguidos, en una sola imagen. */
export function tira(cuadros) {
  const c = new Lienzo(cuadros[0].w * cuadros.length, cuadros[0].h);
  cuadros.forEach((k, n) => c.paste(k, n * k.w, 0));
  return c;
}

/** Más sitio por arriba, para el vapor. */
export function conAire(base, alto) {
  const c = new Lienzo(base.w, base.h + alto);
  c.paste(base, 0, alto);
  return c;
}

const LLAMA = ['#a82c38', '#d8502c', '#f0803a', '#ffa84a', '#ffd05a', '#fff3c4'];
const HOLLIN = [0x1a, 0x0f, 0x1c];
/** Hoguera de leña. `x, y` es el centro de su base. Llamas y chispas solo se ven en el hueco negro de la chimenea. */
export function hoguera(c, x, y, k, a) {
  const boca = c.data.slice();
  const px = (i, j, color) => {
    const o = (Math.round(j) * c.w + Math.round(i)) * 4;
    if (HOLLIN.every((v, n) => boca[o + n] === v)) c.px(i, j, color);
  };
  for (let i = -Math.round(10 * k); i <= 10 * k; i++) {
    const d = i / (10 * k);
    const lengua = 0.72 + 0.2 * Math.sin(i * 0.95 + a) + 0.13 * Math.sin(i * 1.7 - a + 1);
    const alto = 15 * k * (1 - d * d) * lengua;
    for (let j = 0; j < alto; j++) {
      const calor = (1 - j / alto) * 0.75 + (1 - Math.abs(d)) * 0.45 - 0.1;
      px(x + i, y - j, LLAMA[Math.max(0, Math.min(5, Math.floor(calor * 6)))]);
    }
  }
  // Chispas que suben y se apagan
  for (const [i, fase] of [[-3, 0], [3, 0.55]]) {
    const t = (a / VUELTA + fase) % 1;
    if (t < 0.8) px(x + i + Math.sin(t * 6 + i), y - (9 + t * 10) * k, t < 0.4 ? LLAMA[4] : LLAMA[2]);
  }
  // Leños cruzados, con brasa
  for (let i = -8; i <= 8; i++) for (const s of [-1, 1]) {
    const j = Math.round(y + 1 - (s * i + 8) * 0.16);
    c.px(x + i, j, i % 5 === 0 ? '#d8502c' : '#6b3a2a').px(x + i, j + 1, '#3a1c22');
  }
}

/** Llama de vela, de dos píxeles de ancho. `x` es el borde izquierdo e `y`, lo más bajo. */
export function llama(c, x, y, a, fase = 0) {
  const alto = 4 + Math.round(0.9 * Math.sin(a + fase * 2));
  for (let j = 0; j < alto; j++) {
    const color = j === 0 ? '#f0803a' : j < 2 ? '#fff3c4' : '#ffc84a';
    c.px(x, y - j, color);
    if (j < alto - 1) c.px(x + 1, y - j, color);
  }
  // La punta se inclina a un lado y a otro
  if (Math.sin(a + fase) > 0.3) c.px(x + 1, y - alto + 1, '#ffc84a');
}

/** Humo de chimenea: bocanadas que crecen, se deshacen y se van con el viento. Cada vuelta, una ocupa el lugar de la siguiente. */
export function humo(c, x, y, alto, a, n = 4) {
  for (let i = n - 1; i >= 0; i--) {
    const t = (a / VUELTA + i) / n;
    const [cx, cy, r] = [x + t * t * 9 + Math.sin(t * 7) * 1.5, y - t * alto, 2 + t * 3];
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let k = Math.floor(cx - r); k <= cx + r; k++) {
      if (Math.hypot(k - cx, (j - cy) * 1.15) > r || (c.alpha(k, j) === 255)) continue;
      c.px(k, j, k - cx + j - cy > r * 0.5 ? '#a9a3bd' : '#e6e3ee', Math.round(200 * (1 - t) ** 0.8));
    }
  }
}

/** Chorro que cae de `y0` a `y1`. Los tramos claros bajan un píxel por dibujo. */
export function chorro(c, x, y0, y1, n, ancho = 1) {
  for (let y = Math.round(y0); y <= y1; y++) for (let i = 0; i < ancho; i++) {
    const k = (((y - n + i * 3 + x) % 8) + 8) % 8;
    c.px(x + i, y, k < 2 ? '#ffffff' : k < 5 ? '#cdeef8' : '#9ad6ea');
  }
}

/** Onda que se abre donde cae el agua. Solo se ve sobre lo azul. */
export function onda(c, x, y, radio, t) {
  const r = 1.5 + t * radio;
  const color = t < 0.4 ? '#ffffff' : t < 0.75 ? '#cdeef8' : '#a8dcee';
  for (let g = 0; g < 48; g++) {
    const [i, j] = [Math.round(x + Math.cos((g / 48) * VUELTA) * r), Math.round(y + Math.sin((g / 48) * VUELTA) * r * 0.5)];
    const o = (j * c.w + i) * 4;
    if (c.alpha(i, j) && c.data[o + 2] > c.data[o] + 35) c.px(i, j, color);
  }
}

/** Vapor que sube en volutas. Nunca tapa el mueble. */
export function vapor(c, x, y, alto, a, radio = 1.5) {
  for (let i = 0; i < 3; i++) {
    const t = (a / VUELTA + i / 3) % 1;
    const [cx, cy, r] = [x + Math.sin(t * 5 + i * 2) * 1.8, y - t * alto, radio * (0.7 + t * 0.6)];
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let k = Math.floor(cx - r); k <= cx + r; k++) {
      if (Math.hypot(k - cx, j - cy) <= r && !c.alpha(k, j)) {
        // El lado en sombra lo separa de un fondo claro
        const sombra = k - cx + j - cy > r * 0.75;
        c.px(k, j, sombra ? '#8f86ac' : '#ffffff', Math.round(215 * (1 - t) + 40));
      }
    }
  }
}
