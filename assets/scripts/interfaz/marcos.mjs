/**
 * Marcos que se estiran: el CSS usa las esquinas tal cual y repite los bordes y el centro
 * (`border-image`). El trozo que se repite debe casar consigo mismo.
 */
import { ruido } from '../lienzo.mjs';
import { M, contorno, dibujo, esfera, mezcla, tono } from '../volumen.mjs';

export const PAPEL = ['#a87f52', '#d3b181', '#ecd6a8', '#f8e9c6', '#fdf4dc'];

/** Distancia al borde más cercano del rectángulo y si ese borde mira a la luz. */
const borde = (i, j, w, h) => {
  const d = Math.min(i, j, w - 1 - i, h - 1 - j);
  return { d, luz: d === i || d === j };
};

/** Papel viejo, tostado hacia el borde. Sin motas en el centro: al repetirse harían cuadrícula. */
const papel = (c, x, y, w, h) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const { d } = borde(i, j, w, h);
    c.px(x + i, y + j, d === 0 ? PAPEL[1] : d === 1 || (d === 2 && (i + j) % 2) ? PAPEL[2] : PAPEL[3]);
  }
};

/** Cuero de las tapas: grano fino y canto con luz. */
const cuero = (c, x, y, w, h, m) => {
  c.suave(x, y, w, h, 4, m[2]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!c.alpha(x + i, y + j)) continue;
    const { d, luz } = borde(i, j, w, h);
    const grano = ruido(i, j, 5);
    c.px(x + i, y + j, d === 0 ? m[luz ? 4 : 0] : d === 1 ? m[luz ? 3 : 1] : grano > 0.93 ? m[3] : grano < 0.05 ? m[1] : m[2]);
  }
};

const filete = (c, x, y, w, h) => {
  c.rect(x, y, w, 1, M.oro[4]).rect(x, y, 1, h, M.oro[4]).rect(x, y + h - 1, w, 1, M.oro[2]).rect(x + w - 1, y, 1, h, M.oro[2]);
};

/** Cantonera dorada: triángulo con un clavo, en la esquina que digan `sx` y `sy` (1 o -1). */
const cantonera = (c, x, y, sx, sy, n) => {
  for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) {
    if (i + j < 2) continue;
    const orilla = i + j >= n - 1;
    c.px(x + i * sx, y + j * sy, orilla ? M.oro[1] : tono(M.oro, 0.95 - (i + j) / n * 0.4 - (sx < 0) * 0.12 - (sy < 0) * 0.12, i, j));
  }
  c.px(x + 4 * sx, y + 4 * sy, M.oro[1]).px(x + 3 * sx, y + 3 * sy, M.oro[5]);
};
const cantoneras = (c, x, y, w, h, n) => { for (const sx of [1, -1]) for (const sy of [1, -1]) cantonera(c, sx > 0 ? x : x + w - 1, sy > 0 ? y : y + h - 1, sx, sy, n); };

/** Botón de tela con ribete: cara, puntadas y canto inferior. */
const boton = (m, puntada, ribete) => dibujo(26, 26, (c) => {
  c.suave(1, 1, 24, 24, 4, m[0]).suave(1, 1, 24, 21, 4, ribete).suave(2, 2, 22, 19, 3, m[3]);
  for (let i = 4; i < 22; i++) c.px(i, 2, m[4]).px(i, 20, m[2]);
  for (let j = 4; j < 19; j++) c.px(2, j, m[4]).px(23, j, m[2]);
  // El centro mide 8: puntadas de 2 y huecos de 2.
  for (let i = 5; i < 21; i++) if ((i - 1) % 4 < 2) c.px(i, 4, puntada).px(i, 18, puntada);
  for (let j = 5; j < 18; j++) if ((j - 1) % 4 < 2) c.px(4, j, puntada).px(21, j, puntada);
});

export const marcos = () => ({
  /** Tapa de un libro de cuentos cerrado: lomo a la izquierda, filete dorado y cantoneras. */
  portada: dibujo(68, 60, (c) => {
    cuero(c, 1, 1, 66, 58, M.rojo);
    for (let j = 2; j < 58; j++) {
      c.rect(2, j, 7, 1, M.rojo[1]).px(3, j, M.rojo[3]).px(4, j, M.rojo[2]).px(9, j, M.rojo[0]).px(10, j, M.rojo[0]).px(11, j, M.rojo[3]);
      if ([8, 11, 48, 51].includes(j)) c.rect(1, j, 9, 1, M.oro[3]).px(3, j, M.oro[5]).px(8, j, M.oro[1]);
    }
    filete(c, 15, 5, 48, 50);
    filete(c, 17, 7, 44, 46);
    cantoneras(c, 14, 4, 50, 52, 13);
  }),

  /** Libro abierto por una página: tapas, cantos de las hojas y papel. */
  pagina: dibujo(56, 56, (c) => {
    cuero(c, 1, 1, 54, 54, M.rojo);
    c.rect(5, 5, 46, 46, M.rojo[0]);
    c.rect(5, 5, 46, 45, PAPEL[1]).rect(5, 47, 46, 1, PAPEL[3]).rect(5, 49, 46, 1, PAPEL[3]).rect(50, 5, 1, 45, PAPEL[3]).rect(48, 5, 1, 44, PAPEL[3]);
    papel(c, 5, 5, 43, 42);
    // Filete rojo de imprenta, con las esquinas metidas.
    const [a, b, d, e] = [9, 9, 43, 42];
    c.rect(a + 4, b, d - a - 7, 1, M.rojo[3]).rect(a + 4, e, d - a - 7, 1, M.rojo[3]).rect(a, b + 4, 1, e - b - 7, M.rojo[3]).rect(d, b + 4, 1, e - b - 7, M.rojo[3]);
    for (const [x, y, sx, sy] of [[a, b, 1, 1], [d, b, -1, 1], [a, e, 1, -1], [d, e, -1, -1]]) {
      for (const [i, j] of [[4, 1], [4, 2], [3, 3], [2, 4], [1, 4]]) c.px(x + i * sx, y + j * sy, M.rojo[3]);
      c.rect(Math.min(x, x + sx), Math.min(y, y + sy), 2, 2, M.oro[2]);
    }
    cantoneras(c, 1, 1, 54, 54, 9);
  }),

  /** Carta de correo aéreo: orla de rayas rojas y verdes. El dibujo de las rayas se repite cada 12. */
  carta: dibujo(38, 38, (c) => {
    c.suave(1, 1, 36, 36, 2, PAPEL[3]);
    for (let j = 0; j < 36; j++) for (let i = 0; i < 36; i++) {
      if (!c.alpha(i + 1, j + 1)) continue;
      const { d, luz } = borde(i, j, 36, 36);
      const k = (i + j) % 12;
      if (d > 3) continue;
      const raya = k < 4 ? M.rojo : k >= 6 && k < 10 ? M.verde : null;
      c.px(i + 1, j + 1, raya ? raya[d === 0 && luz ? 4 : d === 3 && !luz ? 2 : 3] : PAPEL[d === 3 ? 2 : 4]);
    }
    papel(c, 5, 5, 28, 28);
  }),

  boton_rojo: boton(M.rojo, '#f7c9a0', M.oro[3]),
  boton_verde: boton(M.verde, '#bfe3a0', M.oro[3]),
  boton_papel: boton([PAPEL[0], PAPEL[1], PAPEL[1], PAPEL[3], PAPEL[4], PAPEL[4]], M.rojo[3], M.rojo[2]),

  /** Nieve posada sobre un botón o un cartel. */
  nieve: dibujo(44, 12, (c) => {
    const cae = [4, 5, 6, 6, 6, 5, 4, 4, 4, 5, 6, 7, 8, 7, 6, 5, 4, 4, 3, 3];
    for (let i = 1; i < 43; i++) {
      const esquina = Math.max(0, 4 - i, i - 39);
      const alto = 1 + Math.ceil(esquina * 0.7);
      const fin = 2 + cae[(i + 7) % 20] - (esquina > 2 ? 2 : 0);
      for (let j = alto; j <= fin; j++) c.px(i, j, j === alto ? M.nieve[5] : j >= fin - 1 ? M.nieve[j === fin ? 2 : 3] : M.nieve[4]);
    }
  }),

  /** Lazo de los títulos: banda con filetes dorados y puntas dobladas por detrás. */
  cinta: dibujo(56, 26, (c) => {
    for (const [x, s] of [[1, 1], [54, -1]]) for (let i = 0; i < 12; i++) {
      const muesca = Math.max(0, 5 - i);
      for (let j = 5; j < 25; j++) if (Math.abs(j - 14.5) >= muesca) c.px(x + i * s, j, j === 5 ? M.rojo[3] : i > 8 ? M.rojo[0] : M.rojo[1]);
    }
    for (let i = 8; i < 48; i++) for (let j = 1; j < 21; j++) {
      const v = j === 1 ? 4 : j === 20 ? 1 : j === 3 || j === 18 ? null : 3;
      c.px(i, j, v === null ? M.oro[j === 3 ? 4 : 2] : M.rojo[i === 8 ? 4 : i === 47 ? 1 : v]);
    }
    for (let k = 0; k < 4; k++) c.rect(8 + k, 21 + k, 4 - k, 1, M.rojo[0]).rect(44, 21 + k, 4 - k, 1, M.rojo[0]);
  }),

  /** Cartel de madera con clavos, para el nombre de la estancia. */
  cartel: dibujo(38, 30, (c) => {
    c.suave(1, 1, 36, 28, 3, M.madera[2]);
    for (let j = 1; j < 29; j++) for (let i = 1; i < 37; i++) {
      if (!c.alpha(i, j)) continue;
      const { d, luz } = borde(i - 1, j - 1, 36, 28);
      const veta = ruido(Math.floor(i / 6), j, 12) > 0.7;
      c.px(i, j, d < 3 ? M.clara[d === 0 ? (luz ? 5 : 1) : d === 1 ? (luz ? 4 : 2) : 2] : d === 3 ? M.oscura[0] : M.oscura[veta ? 1 : 2]);
    }
    for (const x of [3, 33]) for (const y of [3, 25]) c.rect(x, y, 2, 2, M.oro[4]).px(x + 1, y + 1, M.oro[1]);
  }),

  /** Etiqueta de regalo de cartón, para los avisos breves. */
  etiqueta: dibujo(42, 26, (c) => {
    for (let j = 1; j < 25; j++) for (let i = 1; i < 41; i++) {
      const corte = Math.max(0, 7 - Math.min(j - 1, 24 - j));
      if (i - 1 < corte) continue;
      const abajo = j === 24 || i === 40;
      c.px(i, j, abajo ? M.carton[2] : j === 1 || i - 1 === corte ? M.carton[5] : M.carton[4]);
    }
    for (let i = 16; i < 38; i += 2) c.px(i, 3, M.carton[2]).px(i, 22, M.carton[2]);
  }),

  /** Hueco del inventario: cajita de madera forrada; dorada, cuando el objeto está elegido. */
  ...Object.fromEntries([['hueco', M.madera, M.clara, PAPEL[3], PAPEL[2]], ['hueco_elegido', M.oro, M.oro, '#ffffff', '#fff3c4']].map(([id, m, canto, fondo, orilla]) => [id, dibujo(30, 30, (c) => {
    c.suave(1, 1, 28, 28, 4, m[3]);
    for (let j = 1; j < 29; j++) for (let i = 1; i < 29; i++) {
      if (!c.alpha(i, j)) continue;
      const { d, luz } = borde(i - 1, j - 1, 28, 28);
      if (d < 3) c.px(i, j, d === 0 ? canto[luz ? 5 : 1] : d === 2 ? M.oscura[0] : m[luz ? 4 : 2]);
      else c.px(i, j, d === 3 && luz ? PAPEL[1] : d < 5 ? orilla : fondo);
    }
    for (const [x, y] of [[1, 1], [27, 1], [1, 27], [27, 27]]) esfera(c, x + 0.5, y + 0.5, 2, 2, M.oro);
  })])),

  /** Placa con el nombre de quien habla. */
  placa: dibujo(20, 20, (c) => {
    c.suave(1, 1, 18, 18, 3, M.oro[2]).rect(3, 1, 14, 1, M.oro[5]).rect(1, 3, 1, 14, M.oro[4]).suave(2, 2, 16, 16, 2, M.rojo[1]).suave(2, 2, 16, 15, 2, M.rojo[3]).rect(4, 2, 12, 1, M.rojo[4]);
  }),

  /** Marco de cuadro: de madera, o dorado cuando está elegido. */
  ...Object.fromEntries([['marco_madera', M.madera, PAPEL[2]], ['marco_oro', M.oro, '#fffaf0']].map(([id, m, fondo]) => [id, dibujo(32, 32, (c) => {
    c.suave(1, 1, 30, 30, 2, m[3]);
    for (let j = 1; j < 31; j++) for (let i = 1; i < 31; i++) {
      if (!c.alpha(i, j)) continue;
      const { d, luz } = borde(i - 1, j - 1, 30, 30);
      c.px(i, j, d === 0 ? m[luz ? 5 : 1] : d === 1 ? m[luz ? 4 : 2] : d === 2 ? m[luz ? 2 : 4] : d === 3 ? m[0] : d === 4 && luz ? mezcla(fondo, '#5a3040', 0.3) : fondo);
    }
  })])),

  /** Renglón para escribir. */
  renglon: dibujo(32, 26, (c) => {
    c.rect(1, 1, 30, 24, '#fffaf0').rect(1, 1, 30, 1, PAPEL[1]).rect(1, 1, 1, 24, PAPEL[1]).rect(1, 24, 30, 1, PAPEL[2]);
    for (let i = 4; i < 28; i++) if (i % 4 < 3) c.px(i, 20, M.azul[4]);
  }),

  /** Barra de progreso vacía y su relleno de bastón de caramelo. */
  barra: dibujo(24, 12, (c) => { c.suave(1, 1, 22, 10, 4, PAPEL[1]); c.rect(4, 1, 16, 1, PAPEL[0]).rect(3, 2, 18, 1, PAPEL[0]); }),
  caramelo: (() => {
    const c = dibujo(12, 8, () => {}, false);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) { const m = (i + j) % 12 < 6 ? M.rojo : M.blanco; c.px(i, j, m[j === 0 ? 4 : j === 1 ? 5 : j > 5 ? 2 : m === M.rojo ? 3 : 4]); }
    return c;
  })(),

  /** Sello con el borde dentado; dentro, un paisaje nevado detrás del retrato. */
  sello: (() => {
    const c = dibujo(54, 54, (l) => {
      l.rect(1, 1, 52, 52, PAPEL[4]);
      for (let k = 0; k < 9; k++) for (const [x, y] of [[k * 6 + 2, 1], [k * 6 + 2, 52], [1, k * 6 + 2], [52, k * 6 + 2]]) {
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.abs(i) + Math.abs(j) < 2 && x + i >= 0 && y + j >= 0 && x + i < 54 && y + j < 54) l.data[((y + j) * 54 + x + i) * 4 + 3] = 0;
      }
    }, false);
    contorno(c);
    c.rect(5, 5, 44, 44, M.azul[2]);
    for (let j = 6; j < 48; j++) for (let i = 6; i < 48; i++) {
      const loma = 32 + Math.sin(i / 7) * 3;
      c.px(i, j, j > loma ? tono(M.nieve, 0.95 - (j - loma) / 40, i, j) : tono(M.azul, 0.55 + j / 90, i, j, 0.9));
    }
    for (let k = 0; k < 16; k++) c.px(7 + ruido(k, 1, 4) * 40, 7 + ruido(k, 2, 4) * 24, '#ffffff');
    return c;
  })(),
});
