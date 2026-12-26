/** Adornos sueltos de los menús: lacre, acebo, bola, guirnalda y cadenas. */
import { M, cilindro, contorno, cojin, dibujo, esfera, tono } from '../volumen.mjs';
import { PAPEL } from './marcos.mjs';

/** Hoja de acebo con sus puntas y su nervio (`+`). `s` la refleja. */
const hoja = (c, x, y, s) => {
  ['.#...#......', '.##.###..#..', '..########..', '###++#######', '.####+++###.', '..#####++++.', '.###.#####..', '.#....##.#..'].forEach((f, j) => [...f].forEach((p, i) => {
    if (p !== '.') c.px(x + i * s, y + j, p === '+' ? M.hoja[5] : j < 3 ? M.hoja[4] : j < 5 ? M.hoja[3] : M.hoja[2]);
  }));
};

/** Lupa de aro dorado y mango rojo. El signo dice si aleja o acerca. */
const lupa = (acerca) => dibujo(24, 26, (c) => {
  for (let k = 0; k < 8; k++) for (let j = 0; j < 4; j++) c.px(15 + k - (j >> 1), 16 + k + ((j + 1) >> 1), M.rojo[[5, 4, 3, 1][j]]);
  for (let y = 1; y < 21; y++) for (let x = 1; x < 21; x++) {
    const [i, j] = [x - 10.5, y - 10.5];
    const r = Math.hypot(i, j);
    if (r > 9.6) continue;
    const luz = -(i + j) / (r * 1.42 || 1);
    c.px(x, y, r > 7 ? tono(M.oro, (r > 8.6 ? 0.55 : 0.65) + luz * 0.3, x, y, 0) : tono(M.agua, 0.78 + luz * 0.14, x, y, 0));
  }
  c.rect(6, 6, 2, 1, '#ffffff').rect(5, 7, 1, 2, '#ffffff');
  c.rect(7, 9, 8, 3, M.rojo[2]);
  if (acerca) c.rect(9, 7, 3, 8, M.rojo[2]);
});

const LUCES = [M.rojo, M.oro, M.azul, M.naranja];

/** Dos ondas, una o un aspa a los lados de un adorno. La forma dice el volumen, no el color. */
const volumen = (c, ondas) => {
  for (const [lejos, alto] of [[0, 3], [4, 7]].slice(0, ondas)) for (const s of [-1, 1]) {
    const x = s < 0 ? 5 - lejos : 20 + lejos;
    c.rect(x, 10 - Math.floor(alto / 2), 1, alto, PAPEL[4]).px(x - s, 9 - Math.floor(alto / 2), PAPEL[4]).px(x - s, 10 + Math.ceil(alto / 2), PAPEL[4]);
  }
  // El aspa, al lado, como en los mandos de volumen.
  if (!ondas) for (let i = 0; i < 5; i++) c.px(20 + i, 8 + i, PAPEL[4]).px(24 - i, 8 + i, PAPEL[4]);
};

/** Dos corcheas doradas, como un adorno del árbol, con las cabezas de bola roja. */
const nota = (ondas) => dibujo(26, 24, (c) => {
  for (let x = 8; x < 19; x++) for (let j = 0; j < 4; j++) c.px(x, 3 + j - (x > 13 ? 1 : 0), M.oro[[5, 4, 3, 2][j]]);
  for (const [x, y] of [[8, 5], [17, 4]]) for (let j = 0; j < 13; j++) c.px(x, y + j, M.oro[4]).px(x + 1, y + j, M.oro[2]);
  for (const [x, y] of [[7, 18], [16, 17]]) { esfera(c, x, y, 3.2, 2.7, M.rojo, 0.05); c.px(x - 1, y - 1, '#ffe3d0'); }
  volumen(c, ondas);
});

/** Campanita dorada. */
const campana = (ondas) => dibujo(26, 24, (c) => {
  const medio = 12.5;
  c.rect(11, 1, 4, 1, M.oro[4]).rect(10, 2, 1, 2, M.oro[4]).rect(15, 2, 1, 2, M.oro[2]).rect(11, 4, 4, 1, M.oro[2]);
  const anchos = [2, 3, 3.5, 4, 4, 4, 4.5, 4.5, 4.5, 5, 5.5, 6.5, 6.5];
  anchos.forEach((r, j) => {
    for (let x = Math.ceil(medio - r); x <= medio + r; x++) {
      const n = (x - medio) / r;
      const v = j === 11 ? 0.95 - 0.3 * n : j === 12 ? 0.3 : 0.72 - 0.42 * n - (n < -0.7 ? 0.25 : 0);
      c.px(x, 5 + j, tono(M.oro, v, x, j));
    }
  });
  esfera(c, medio, 19.5, 2, 2, M.rojo, 0.1);
  c.rect(10, 8, 1, 5, '#fff6d6');
  volumen(c, ondas);
});

/** Móvil de juguete, dorado y con un copo en la pantalla: la vibración. */
const movil = (ondas) => dibujo(26, 24, (c) => {
  cojin(c, 8, 1, 10, 21, 2, M.oro, 2);
  for (let y = 4; y < 17; y++) for (let x = 9; x < 17; x++) c.px(x, y, tono(M.azul, 0.75 - (y - 4) * 0.03, x, y, 0));
  c.sprite(10, 7, ['#..#..', '.####.', '##..##', '##..##', '.####.', '#..#..'].map((f) => f.replace('#..#..', '#.##.#')), { '#': '#ffffff' });
  c.rect(11, 19, 4, 1, M.oro[1]);
  volumen(c, ondas);
});

export const adornos = () => ({
  /** Dos ondas que salen de la antena del walkie-talkie, hacia arriba a la derecha. */
  ondas: dibujo(11, 11, (c) => {
    for (const r of [4, 8]) for (let x = 0; x < 10; x++) for (let y = 1; y < 11; y++) {
      const lejos = Math.hypot(x, 10 - y);
      if (Math.abs(lejos - r) < 0.6 && x > 0 && y < 10) c.px(x, y, PAPEL[4]);
    }
  }),
  campana_normal: campana(2),
  campana_suave: campana(1),
  campana_no: campana(0),
  nota_normal: nota(2),
  nota_suave: nota(1),
  nota_no: nota(0),
  movil_normal: movil(2),
  movil_suave: movil(1),
  movil_no: movil(0),

  acebo: dibujo(30, 16, (c) => {
    hoja(c, 1, 1, 1); hoja(c, 28, 1, -1);
    for (const [x, y] of [[12, 7], [17.5, 7], [14.7, 11.5]]) { esfera(c, x, y, 2.7, 2.7, M.rojo, 0.05); c.px(x - 1, y - 1, '#ffe3d0'); }
  }),

  /** Lacre de borde irregular con un abeto en relieve. */
  lacre: dibujo(26, 26, (c) => {
    for (let y = 1; y < 25; y++) for (let x = 1; x < 25; x++) {
      const [i, j] = [x - 12.5, y - 12.5];
      const a = Math.atan2(j, i);
      const n = Math.hypot(i, j) / (10.6 + 0.7 * Math.sin(a * 3 + 1) + 0.6 * Math.sin(a * 5));
      if (n > 1) continue;
      const luz = -(i + j) / (Math.hypot(i, j) * 1.42 || 1);
      const v = n > 0.92 ? 0.45 + luz * 0.3 : n > 0.78 ? 0.68 + luz * 0.28 : n > 0.68 ? 0.45 - luz * 0.35 : 0.6;
      c.px(x, y, tono(M.rojo, v, x, y, 0));
    }
    c.sprite(9, 7, ['...#...', '..##+..', '..##+..', '.###++.', '..##+..', '.###++.', '####+++', '...#...', '...+...'], { '#': M.rojo[5], '+': M.rojo[4] });
  }),

  /** Bola del árbol con el signo de pausa. */
  bola: dibujo(26, 31, (c) => {
    c.rect(11, 1, 4, 1, M.oro[4]).rect(10, 2, 1, 2, M.oro[4]).rect(15, 2, 1, 2, M.oro[2]);
    cilindro(c, 9, 4, 8, 3, M.oro);
    esfera(c, 12.5, 18.2, 11.5, 11.4, M.rojo, 0.05);
    for (const x of [8, 14]) c.rect(x, 14, 4, 10, M.rojo[1]).rect(x, 13, 4, 10, PAPEL[4]).rect(x + 3, 13, 1, 10, PAPEL[2]);
    c.rect(5, 11, 2, 3, '#ffe3d0').rect(7, 9, 2, 2, '#ffe3d0');
  }),

  /** Manopla roja con el dedo estirado, para enseñar los gestos. */
  manopla: dibujo(18, 22, (c) => {
    cojin(c, 7, 1, 5, 12, 2, M.rojo, 2);
    cojin(c, 4, 8, 12, 9, 3, M.rojo, 2);
    cojin(c, 1, 9, 5, 5, 2, M.rojo, 2);
    cojin(c, 4, 16, 12, 5, 1, M.blanco, 2);
    for (const x of [7, 10, 13]) c.rect(x, 17, 1, 3, M.blanco[2]);
  }),

  /** Walkie-talkie de juguete: antena de bastón de caramelo, rejilla dorada y nieve en el borde. */
  walkie: dibujo(24, 36, (c) => {
    for (let j = 0; j < 13; j++) for (let i = 0; i < 4; i++) c.px(16 + i, 1 + j, ((i + j) >> 1) % 3 ? M.blanco[[5, 5, 4, 3][i]] : M.rojo[[5, 4, 3, 2][i]]);
    cilindro(c, 4, 9, 6, 4, M.oro);
    cojin(c, 2, 12, 20, 23, 3, M.rojo, 3);
    cojin(c, 5, 16, 14, 7, 2, M.oro, 2);
    for (const y of [18, 20]) for (let x = 7; x < 17; x += 2) c.px(x, y, M.oro[0]);
    esfera(c, 8, 29, 3, 3, M.verde, 0.1);
    c.rect(14, 26, 5, 2, M.crema[4]).rect(14, 30, 5, 2, M.crema[4]);
    // La nieve, con el borde desigual.
    [2, 3, 3, 2, 2, 3, 4, 3, 2, 2, 3, 3, 2, 2, 3, 4, 3, 2].forEach((n, i) => { c.rect(3 + i, 11, 1, n, '#ffffff').px(3 + i, 10 + n, M.blanco[3]); });
  }),

  lupa_menos: lupa(false),
  lupa_mas: lupa(true),

  /** Tira que se repite, con dos fotogramas: en cada uno brillan unas bombillas. */
  guirnalda: (() => {
    const c = dibujo(96, 56, (l) => {
      for (const f of [0, 1]) {
        const y0 = f * 28;
        const curva = (x) => y0 + 3 + Math.round(9 * Math.sin(((x + 0.5) / 96) * Math.PI));
        for (let x = 0; x < 96; x++) { const y = curva(x); for (let j = -2; j <= 2; j++) if (Math.abs(j) < 2 || (x * 7 + j) % 3 === 0) l.px(x, y + j, M.hoja[j < 0 ? ((x + j) % 3 ? 3 : 4) : j ? 1 : (x % 4 ? 2 : 3)]); }
        for (let k = 0; k < 8; k++) {
          const x = 6 + k * 12;
          const y = curva(x) + 3;
          const m = LUCES[k % 4];
          const viva = k % 2 === f;
          l.rect(x - 1, y, 3, 1, M.oro[1]);
          l.rect(x - 1, y + 1, 3, 3, viva ? m[4] : m[2]).px(x, y + 4, viva ? m[4] : m[2]).px(x - 1, y + 1, viva ? '#fffbe0' : m[3]).px(x, y + 2, viva ? '#fff3c4' : m[2]);
        }
      }
    }, false);
    return contorno(c);
  })(),

  /** Eslabones de los que cuelgan el cartel y la bola. */
  cadena: dibujo(5, 6, (c) => c.rect(1, 0, 3, 1, M.oro[4]).rect(1, 1, 1, 3, M.oro[4]).rect(3, 1, 1, 3, M.oro[1]).rect(1, 3, 3, 1, M.oro[2]).rect(2, 4, 1, 2, M.oro[3]), false),

  /** Ojal de la etiqueta, con su cordel. */
  ojal: dibujo(12, 12, (c) => { esfera(c, 5.5, 5.5, 4, 4, M.rojo); c.ellipse(5.5, 5.5, 1.6, 1.6, '#2b1526'); }),

  /** Marcapáginas de tela que asoma del libro. */
  marcapaginas: dibujo(14, 34, (c) => {
    cojin(c, 1, -3, 12, 36, 2, M.verde, 3);
    for (let x = 0; x < 14; x++) for (let j = 27 + Math.round(Math.abs(x - 6.5)); j < 34; j++) c.data[(j * 14 + x) * 4 + 3] = 0;
    c.rect(4, 0, 1, 25, M.oro[4]).rect(9, 0, 1, 25, M.oro[2]);
  }),

  estrella: dibujo(15, 15, (c) => c.sprite(1, 1, ['......#......', '.....##+.....', '.....##+.....', '#######++++++', '.######+++++.', '..#####++++..', '...####+++...', '..#####++++..', '..###...+++..', '.##.......++.', '.#.........+.'], { '#': M.oro[5], '+': M.oro[3] })),
});
