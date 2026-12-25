/** Fondo de los menús: pueblo nevado de noche, cielo con estrellas y copos. Todo se repite sin costura. */
import { Lienzo, ruido } from '../lienzo.mjs';
import { M, cilindro, dibujo, esfera, tono } from '../volumen.mjs';

const ANCHO = 256;
const ALTO = 150;
const NOCHE = ['#141a3a', '#1b2450', '#26346a', '#355088', '#4d71a8', '#7a9cc8'];
/** Perfil de una loma: suma de ondas enteras, para que el final case con el principio. */
const loma = (base, ondas) => (x) => base + ondas.reduce((s, [n, a, f]) => s + a * Math.sin(((x / ANCHO) * n + f) * Math.PI * 2), 0);

const capa = (c, perfil, tonos, hasta = ALTO) => {
  for (let x = 0; x < ANCHO; x++) for (let y = Math.round(perfil(x)); y < hasta; y++) {
    const d = y - Math.round(perfil(x));
    c.px(x, y, tonos[Math.min(tonos.length - 1, d < 2 ? 0 : 1 + Math.floor(d / 13 + ((x + y) % 2) * 0.35))]);
  }
};

const abeto = (c, x, y, h, verdes, nieve) => {
  for (let j = 0; j < h; j++) {
    const piso = (j % Math.ceil(h / 3)) / Math.ceil(h / 3);
    const r = Math.max(0, Math.round((j / h) * h * 0.26 + piso * h * 0.14));
    for (let i = -r; i <= r; i++) {
      const k = i < -r * 0.2 ? 1 : 0;
      c.px((x + i + ANCHO) % ANCHO, y - h + j, piso < 0.3 && i < r * 0.4 && j > 1 ? nieve : verdes[k]);
    }
  }
  c.rect(x, y, 2, 2, '#3a2438');
};

const casa = (c, x, y, w, h) => {
  const muro = dibujo(w + 14, h + 34, (l) => {
    const y0 = 24;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) l.px(7 + i, y0 + j, j % 5 === 4 ? M.oscura[0] : tono(M.oscura, 0.42 - (i / w) * 0.2, i, j));
    // Tejado a dos aguas con nieve.
    const media = w / 2 + 5;
    for (let j = 0; j < 20; j++) {
      const r = (j / 20) * media;
      for (let i = Math.ceil(-r); i <= r; i++) l.px(7 + w / 2 + i, y0 - 17 + j, r - Math.abs(i) < 5 || j < 5 ? M.nieve[i < 0 ? 4 : 3] : M.oscura[1]);
    }
    cilindro(l, 7 + w - 9, 5, 5, 12, M.ladrillo); l.rect(6 + w - 9, 3, 7, 3, M.nieve[5]);
    const luz = (vx, vy, vw, vh) => { l.rect(vx - 1, vy - 1, vw + 2, vh + 2, M.madera[4]).rect(vx, vy, vw, vh, '#ffc65a').rect(vx, vy, vw - 1, vh - 2, '#ffe39a').rect(vx + Math.floor(vw / 2), vy, 1, vh, M.madera[1]).rect(vx, vy + Math.floor(vh / 2), vw, 1, M.madera[1]).rect(vx - 2, vy + vh + 1, vw + 4, 2, M.nieve[4]); };
    luz(11, y0 + 7, 9, 9); luz(7 + w - 14, y0 + 7, 9, 9); luz(3 + w / 2, y0 - 8, 7, 7);
    l.rect(4 + w / 2 - 2, y0 + 6, 11, h - 6, M.madera[4]).rect(4 + w / 2 - 1, y0 + 7, 9, h - 7, M.rojo[2]).rect(4 + w / 2 - 1, y0 + 7, 2, h - 7, M.rojo[3]);
    esfera(l, 7 + w / 2, y0 + 12, 2.6, 2.6, M.hoja); l.px(7 + w / 2, y0 + 12, M.rojo[4]);
  });
  for (let j = 0; j < muro.h; j++) for (let i = 0; i < muro.w; i++) { const o = (j * muro.w + i) * 4; if (muro.data[o + 3]) c.data.set(muro.data.subarray(o, o + 4), ((y - muro.h + 10 + j) * ANCHO + x + i) * 4); }
};

export const paisaje = () => ({
  paisaje: (() => {
    const c = new Lienzo(ANCHO, ALTO);
    capa(c, loma(34, [[2, 12, 0.1], [5, 5, 0.4], [9, 2, 0]]), [NOCHE[4], NOCHE[3], NOCHE[3], NOCHE[3]]);
    const media = loma(60, [[1, 7, 0.3], [3, 5, 0.1]]);
    for (let k = 0; k < 34; k++) { const x = Math.floor(ruido(k, 3, 9) * ANCHO); abeto(c, x, Math.round(media(x)) + 3, 14 + Math.floor(ruido(k, 4, 9) * 9), ['#1d3560', '#26457a'], '#7a9cc8'); }
    capa(c, media, ['#b9cdea', '#8fadd8', '#7f9dcc', '#7492c4']);
    const cerca = loma(94, [[1, 8, 0.75], [2, 4, 0.2]]);
    casa(c, 30, Math.round(cerca(56)) + 2, 40, 22);
    casa(c, 158, Math.round(cerca(176)) + 2, 34, 20);
    for (const [x, h] of [[14, 34], [92, 40], [108, 28], [146, 32], [212, 38], [228, 27], [246, 44]]) abeto(c, x, Math.round(cerca(x)) + 5, h, [M.hoja[1], M.hoja[2]], M.nieve[4]);
    capa(c, cerca, ['#f2f7ff', '#d3e1f5', '#bfd2ee', '#b0c6e6', '#a4bbdf']);
    // Luz de las ventanas en la nieve.
    for (const [x, y, w] of [[57, 14, 20], [182, 14, 17]].map(([x, y, w]) => [x, Math.round(cerca(x)) + y, w])) for (let j = -4; j <= 4; j++) for (let i = -w; i <= w; i++) if ((i / w) ** 2 + (j / 4) ** 2 < 1 && y + j > cerca(x + i) && (i + j) % 2) c.px(x + i, y + j, '#ffe7b0');
    return c;
  })(),

  estrellas: (() => {
    const c = new Lienzo(128, 128);
    for (let k = 0; k < 34; k++) c.px(ruido(k, 1, 2) * 127, ruido(k, 2, 2) * 127, k % 3 ? NOCHE[4] : NOCHE[5]);
    for (const [x, y] of [[22, 18], [90, 40], [54, 84], [112, 108]]) c.rect(x - 2, y, 5, 1, NOCHE[4]).rect(x, y - 2, 1, 5, NOCHE[4]).rect(x - 1, y, 3, 1, '#fff3c4').rect(x, y - 1, 1, 3, '#fff3c4');
    return c;
  })(),

  luna: dibujo(46, 46, (c) => {
    esfera(c, 22.5, 22.5, 21, 21, ['#c9b98f', '#dccb9c', '#efdfae', '#f8ecc4', '#fff6da', '#fffbea'], 0.2);
    for (const [x, y, r] of [[15, 15, 4], [29, 24, 5], [18, 31, 3], [32, 12, 2]]) c.ellipse(x, y, r, r * 0.8, '#e6d4a2').ellipse(x + 0.6, y + 0.8, r - 1, r * 0.8 - 1, '#f3e5b8');
  }, false),

  copos: (() => {
    const c = new Lienzo(128, 128);
    for (let k = 0; k < 20; k++) { const x = 2 + ruido(k, 7, 6) * 122; const y = 2 + ruido(k, 8, 6) * 122; if (k % 4 === 0) c.rect(Math.round(x) - 1, Math.round(y), 3, 1, '#ffffff').rect(Math.round(x), Math.round(y) - 1, 1, 3, '#ffffff'); else c.rect(Math.round(x), Math.round(y), k % 2 + 1, k % 2 + 1, k % 2 ? '#ffffff' : '#c5d6f0'); }
    return c;
  })(),
});
