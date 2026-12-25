/** Objetos del inventario y efectos. */
import { Lienzo } from './lienzo.mjs';
import { P } from './paleta.mjs';
import { M, dibujo, esfera } from './volumen.mjs';

/** Paquete con lazo: tapa clara, frente medio y lado derecho oscuro. */
export const regalo = (papel, lazo) => dibujo(16, 16, (c) => {
  c.rect(2, 7, 12, 8, papel[3]).rect(11, 7, 3, 8, papel[2]).rect(2, 13, 12, 2, papel[1]);
  c.rect(1, 4, 14, 4, papel[4]).rect(1, 4, 13, 1, papel[5]).rect(12, 5, 3, 3, papel[3]).rect(2, 8, 12, 1, papel[1]);
  c.rect(6, 4, 3, 11, lazo[3]).rect(6, 4, 1, 11, lazo[5]).rect(8, 8, 1, 7, lazo[2]);
  esfera(c, 4.8, 2.6, 2.3, 1.7, lazo); esfera(c, 10.2, 2.6, 2.3, 1.7, lazo);
  c.rect(7, 2, 2, 2, lazo[1]);
});

/** La pelota de Siro, amarilla con una franja roja. */
export const pelota = (c, cx, cy, r) => {
  esfera(c, cx, cy, r, r, M.oro);
  const w = Math.floor(r - 0.6);
  return c.rect(cx - w, cy, w * 2 + 1, 1, M.rojo[4]).rect(cx - w, cy + 1, w * 2 + 1, 1, M.rojo[2]);
};

export const objetos = () => ({
  regalo_rojo: regalo(M.rojo, M.oro),
  regalo_azul: regalo(M.azul, M.blanco),
  pelota: dibujo(16, 16, (c) => pelota(c, 7, 8, 5.2)),
  galleta: dibujo(16, 16, (c) => {
    esfera(c, 4.5, 12, 2, 2.6, M.pino); esfera(c, 10.5, 12, 2, 2.6, M.pino); esfera(c, 3.5, 8, 2.6, 1.7, M.pino); esfera(c, 11.5, 8, 2.6, 1.7, M.pino);
    esfera(c, 7.5, 9, 3.6, 3.6, M.pino, 0.1); esfera(c, 7.5, 4.5, 3.5, 3.5, M.pino, 0.12);
    c.px(6, 4, P.linea).px(9, 4, P.linea).rect(7, 6, 2, 1, P.blanco).px(2, 8, P.blanco).px(13, 8, P.blanco).px(7, 8, P.rojo).px(7, 10, P.verdeC).rect(4, 13, 2, 1, P.blanco).rect(10, 13, 2, 1, P.blanco);
  }),
});

const plano = (w, h, pinta, linea = true) => { const c = new Lienzo(w, h); pinta(c); return linea ? c.outline(P.linea) : c; };

export const efectos = () => ({
  sombra: (() => {
    const c = new Lienzo(20, 8);
    c.ellipse(9.5, 3.5, 9.5, 3.5, P.linea);
    for (let i = 3; i < c.data.length; i += 4) if (c.data[i]) c.data[i] = 80;
    return c;
  })(),
  marca: plano(16, 10, (c) => c.ellipse(7.5, 4.5, 6, 3.5, P.oro).ellipse(7.5, 4.5, 4, 2, P.blanco)),
  globo: plano(13, 13, (c) => c.round(1, 1, 11, 8, P.blanco).rect(5, 9, 3, 1, P.blanco).px(6, 10, P.blanco).rect(3, 4, 2, 2, P.rojo).rect(6, 4, 1, 2, P.rojo).rect(8, 4, 2, 2, P.rojo)),
  brillo: plano(9, 9, (c) => c.rect(4, 0, 1, 9, P.blanco).rect(0, 4, 9, 1, P.blanco).rect(3, 3, 3, 3, '#ffe9a8'), false),
});
