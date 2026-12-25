/** Plantas, puertas y rastros del jardín. */
import { manchas, ruido } from './lienzo.mjs';
import { M, cilindro, cojin, dibujo, esfera, tono } from './volumen.mjs';

/** Abeto por pisos: cada uno da sombra al de abajo y guarda nieve por el lado de la luz. */
const abeto = (w, h, pisos, semilla) => dibujo(w, h, (c) => {
  const cx = (w - 1) / 2;
  const tronco = Math.max(4, Math.round(w / 8));
  cilindro(c, Math.round(cx - tronco / 2), h - 12, tronco, 11, M.oscura);
  const alto = (h - 9) / (0.62 * (pisos - 1) + 1);
  for (let k = pisos - 1; k >= 0; k--) {
    const y0 = 1 + k * alto * 0.62;
    const radio = (w / 2 - 2) * (0.42 + 0.58 * ((k + 1) / pisos));
    for (let x = Math.ceil(cx - radio); x <= cx + radio; x++) {
      const n = (x - cx) / radio;
      const punta = 2.2 * Math.abs(Math.sin(x * 0.85 + k)) + ruido(x, k, semilla) * 1.5;
      const fin = alto - 2 - 3.5 * n * n + punta;
      for (let j = Math.floor(Math.abs(n) ** 1.25 * alto * 0.93); j < fin; j++) {
        const abajo = j / alto;
        const aguja = ruido(x, Math.floor((j + Math.abs(x - cx) * 0.5) / 2), semilla + k) * 0.22;
        let v = 0.72 - 0.4 * n - 0.38 * abajo + aguja - 0.08;
        if (k > 0 && j < alto * 0.5 && Math.abs(n) < 0.62) v -= 0.22;
        const nieve = manchas(x + k * 31, y0 + j * 1.6, w / 8, semilla + 7) + (0.5 - abajo) * 0.75 - n * 0.32 > 0.74 && abajo < 0.86;
        c.px(x, y0 + j, nieve ? tono(M.nieve, 0.92 - 0.42 * Math.max(0, n) - abajo * 0.35, x, j) : tono(M.hoja, v, x, j, 0.3));
      }
    }
  }
});

const hojas = (c, cx, cy, rx, ry, semilla, extra = 0) => {
  esfera(c, cx, cy, rx, ry, M.hoja, extra - 0.05);
  for (let i = 0; i < rx * ry * 0.7; i++) {
    const a = ruido(i, 1, semilla) * 6.28;
    const d = Math.sqrt(ruido(i, 2, semilla)) * 0.86;
    const [nx, ny] = [Math.cos(a) * d, Math.sin(a) * d];
    c.px(cx + nx * rx, cy + ny * ry, tono(M.hoja, 0.55 - 0.35 * nx - 0.4 * ny + (i % 2 ? 0.18 : -0.18), 0, 0, 0));
  }
};
const bayas = (c, sitios) => { for (const [x, y] of sitios) c.rect(x, y, 2, 2, M.rojo[4]).px(x + 1, y + 1, M.rojo[1]).px(x, y, '#ffd0c0'); };
export const jardin = () => ({
  abeto_grande: abeto(66, 100, 5, 3),
  abeto: abeto(44, 68, 4, 9),
  abeto_pequeno: abeto(28, 42, 3, 17),
  arbol: dibujo(56, 80, (c) => {
    cilindro(c, 25, 62, 6, 8, M.oscura); cilindro(c, 16, 67, 24, 12, M.rojo); c.rect(15, 66, 26, 3, M.oro[4]).rect(15, 68, 26, 1, M.oro[1]).rect(16, 71, 24, 1, M.rojo[0]);
    const verde = abeto(56, 78, 4, 21);
    for (let y = 0; y < 66; y++) for (let x = 0; x < 56; x++) {
      const o = (y * 56 + x) * 4;
      if (!verde.data[o + 3]) continue;
      // Sin nieve: este está dentro de casa
      const blanco = verde.data[o] > 100;
      const n = (x - 27.5) / 27;
      if (blanco) c.px(x, y + 5, tono(M.hoja, 0.72 - 0.4 * n - (y % 14) * 0.012, x, y, 0.4)); else c.data.set(verde.data.subarray(o, o + 4), ((y + 5) * 56 + x) * 4);
    }
    for (const [y, k] of [[25, 9], [39, 15], [53, 20]]) for (let x = -k; x <= k; x++) { const Y = y + Math.round(5 * (1 - (x / k) ** 2)); c.px(27.5 + x, Y, x % 3 ? M.oro[4] : '#fff3c4').px(27.5 + x, Y + 1, M.oro[1]); }
    [[25, 19], [31, 24], [20, 33], [35, 35], [27, 37], [16, 47], [39, 48], [25, 50], [33, 46], [10, 60], [19, 62], [45, 60], [36, 62], [28, 62]].forEach(([x, y], i) => esfera(c, x, y, 2.4, 2.4, [M.rojo, M.azul, M.oro, M.morado][i % 4], 0.12));
    c.sprite(21, 0, ['......#......', '.....###.....', '#############', '.###########.', '...#######...', '..####.####..', '..##.....##..'], { '#': '#ffd45c' }).rect(26, 3, 2, 2, '#fffbe0').rect(29, 4, 3, 1, M.oro[2]);
  }),
  seto: dibujo(60, 34, (c) => { hojas(c, 13, 22, 12, 10, 1); hojas(c, 46, 22, 12, 10, 2, -0.05); hojas(c, 29.5, 22, 15, 10.5, 3); cojin(c, 2, 2, 56, 15, 7, M.nieve, 5, 0.14); for (const [x, y, k] of [[11, 16, 6], [28, 17, 8], [47, 16, 6]]) esfera(c, x, y, k, 3, M.nieve, 0.12); bayas(c, [[8, 24], [20, 27], [36, 24], [50, 26]]); }),
  arbusto: dibujo(30, 28, (c) => { hojas(c, 8, 18, 7.5, 7.5, 4); hojas(c, 21, 18, 7.5, 7.5, 5, -0.06); hojas(c, 14.5, 15, 9, 9, 6); esfera(c, 13.5, 7, 9, 5.5, M.nieve, 0.12); esfera(c, 22, 13, 4.5, 2.6, M.nieve, 0.05); bayas(c, [[9, 17], [17, 16], [13, 21], [22, 20]]); }),
  arbol_pelado: dibujo(44, 58, (c) => {
    const rama = (x, y, ang, largo, g) => {
      if (largo < 4) return;
      let [a, b] = [x, y];
      for (let i = 0; i < largo; i++) { a += Math.cos(ang); b += Math.sin(ang); c.rect(a, b, g, 1, M.oscura[2]).px(a, b, M.madera[4]); if (g > 1) c.px(a + g - 1, b, M.oscura[0]); if (Math.abs(Math.cos(ang)) > 0.5) c.px(a, b - 1, M.nieve[5]); }
      rama(a, b, ang - 0.5, largo * 0.66, Math.max(1, g - 1)); rama(a, b, ang + 0.55, largo * 0.62, Math.max(1, g - 1));
    };
    rama(19, 55, -1.55, 18, 4); esfera(c, 21, 55, 8, 2.4, M.nieve, 0.15);
  }, false),
  ramas: dibujo(20, 16, (c) => { for (const [dx, dy] of [[-7, -10], [-3, -12], [0, -14], [4, -12], [8, -8]]) for (let t = 0; t <= 1; t += 0.05) c.px(9 + dx * t, 14 + dy * t, t > 0.6 ? M.clara[4] : M.madera[2]); c.ellipse(9, 14, 5, 1.4, M.nieve[5]); }, false),
  /** Redondas y muy juntas: no son de persona ni de perro. */
  huellas: dibujo(36, 24, (c) => { for (const [x, y] of [[4, 18], [10, 12], [17, 15], [22, 8], [29, 10], [31, 3]]) c.ellipse(x, y, 3, 2.2, '#ffffff').ellipse(x, y, 2.5, 1.8, '#a9c0de').ellipse(x + 0.5, y + 0.6, 1.8, 1, '#c6d7ec'); }, false),
  porton: dibujo(92, 76, (c) => {
    const alto = (x) => 26 - Math.round(Math.sin(Math.min(1, Math.min(x, 91 - x) / 44) * Math.PI / 2) * 21);
    for (let x = 4; x < 89; x++) { const y = alto(x); c.px(x, y, M.hierro[5]).rect(x, y + 1, 1, 2, M.hierro[2]).px(x, y + 9, M.hierro[4]).px(x, y + 10, M.hierro[1]); if (y < 13) c.rect(x, y - 2, 1, 2, M.nieve[5]); }
    for (let x = 4; x < 89; x += 6) cilindro(c, x, alto(x) + 1, 3, 72 - alto(x), M.hierro);
    for (const y of [50, 69]) c.rect(4, y, 84, 1, M.hierro[5]).rect(4, y + 1, 84, 3, M.hierro[2]);
    cilindro(c, 43, 5, 5, 69, M.hierro);
    for (const x of [24, 66]) { for (let t = 0; t < 6.3; t += 0.07) c.px(x + Math.cos(t) * 9, 38 + Math.sin(t) * 9, M.oro[Math.sin(t + 0.8) < 0 ? 5 : 2]).px(x + Math.cos(t) * 5, 38 + Math.sin(t) * 5, M.oro[3]); esfera(c, x, 38, 2.5, 2.5, M.oro); }
    esfera(c, 45, 46, 6, 7, M.hierro); esfera(c, 45, 46, 2.6, 3, M.oro);
  }),
});
