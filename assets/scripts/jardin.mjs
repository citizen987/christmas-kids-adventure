/** Muebles y decoración del jardín y la cabaña. */
import { regaloDorado } from './efectos.mjs';
import { azar, manchas, ruido } from './lienzo.mjs';
import { fuego } from './muebles/piezas.mjs';
import { M, cilindro, cojin, dibujo, esfera, frente, mueble, tapa, tono } from './volumen.mjs';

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
/** Piedra tallada: silueta irregular con luz propia. */
const sillar = (c, x, y, w, h, extra = 0) => { c.suave(x, y, w, h, 2, M.piedra[1]); cojin(c, x, y, w - 1, h - 1, 2, M.piedra, 2, extra); };

/** El muñeco de nieve, a medio vestir o terminado. De sombrero lleva la chistera o el regalo dorado. */
const muneco = ({ nariz, bufanda, regalo: tieneRegalo }) => dibujo(34, 50, (c) => {
  const y = 4;
  for (let t = 0; t <= 1; t += 0.05) c.px(9 - 7 * t, y + 26 - 6 * t, M.oscura[2]).px(24 + 7 * t, y + 26 - 7 * t, M.oscura[2]);
  esfera(c, 16.5, y + 34, 11, 10.5, M.nieve, 0.1); esfera(c, 16.5, y + 23, 8.2, 7.8, M.nieve, 0.12); esfera(c, 16.5, y + 14, 6.8, 6.4, M.nieve, 0.16);
  if (!tieneRegalo) { cilindro(c, 11, y + 1, 11, 9, M.carbon); c.rect(8, y + 9, 17, 2, M.carbon[4]).rect(8, y + 10, 17, 1, M.carbon[1]).rect(11, y + 6, 11, 2, M.rojo[3]); }
  c.rect(13, y + 13, 2, 2, '#21112b').rect(19, y + 13, 2, 2, '#21112b');
  if (nariz) c.rect(16, y + 15, 6, 2, '#ff9a4a').rect(16, y + 16, 5, 1, '#c4602c');
  // Contento cuando ya no le falta nada.
  c.rect(14, y + 18, 5, 1, '#21112b');
  if (nariz && bufanda) c.px(13, y + 17, '#21112b').px(19, y + 17, '#21112b');
  if (bufanda) { cojin(c, 10, y + 19, 14, 4, 2, M.rojo, 2); cojin(c, 20, y + 21, 5, 10, 2, M.rojo, 2); }
  for (const b of [27, 32, 37]) c.rect(15, y + b, 2, 2, '#21112b');
  if (tieneRegalo) {
    const r = regaloDorado();
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
      const o = (j * r.w + i) * 4;
      if (r.data[o + 3]) c.data.set(r.data.subarray(o, o + 4), (j * c.w + i + 9) * 4);
    }
  }
});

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
  tocon: dibujo(30, 26, (c) => { cilindro(c, 5, 11, 20, 13, M.madera); for (const x of [9, 14, 19]) c.rect(x, 14, 1, 10, M.madera[1]); esfera(c, 5, 22, 4, 2.6, M.madera); esfera(c, 24, 22, 4, 2.6, M.madera, -0.15); c.ellipse(14.5, 11, 10, 4.6, M.clara[4]).ellipse(14.5, 11, 6, 2.6, M.clara[2]).ellipse(14.5, 11, 4.5, 1.8, M.clara[4]); esfera(c, 12, 8, 8.5, 5, M.nieve, 0.12); }),
  piedra: dibujo(28, 22, (c) => { esfera(c, 14, 13, 13, 8, M.piedra); esfera(c, 9, 14, 7, 6, M.piedra, 0.08); c.rect(17, 12, 1, 6, M.piedra[1]).rect(18, 16, 4, 1, M.piedra[1]); esfera(c, 12, 6, 9, 4.6, M.nieve, 0.12); }),
  ramas: dibujo(20, 16, (c) => { for (const [dx, dy] of [[-7, -10], [-3, -12], [0, -14], [4, -12], [8, -8]]) for (let t = 0; t <= 1; t += 0.05) c.px(9 + dx * t, 14 + dy * t, t > 0.6 ? M.clara[4] : M.madera[2]); c.ellipse(9, 14, 5, 1.4, M.nieve[5]); }, false),
  /** Redondas y muy juntas: no son de persona ni de perro. */
  huellas: dibujo(36, 24, (c) => { for (const [x, y] of [[4, 18], [10, 12], [17, 15], [22, 8], [29, 10], [31, 3]]) c.ellipse(x, y, 3, 2.2, '#ffffff').ellipse(x, y, 2.5, 1.8, '#a9c0de').ellipse(x + 0.5, y + 0.6, 1.8, 1, '#c6d7ec'); }, false),
  chimenea_piedra: dibujo(58, 66, (c) => {
    const r = azar(3);
    c.rect(18, 2, 22, 28, M.piedra[0]).rect(4, 27, 50, 38, M.piedra[0]);
    for (let y = 2; y < 62; y += 7) for (let x = 4 + (y % 2) * 5; x < 52; x += 10) if (y > 27) sillar(c, x, y, Math.min(10, 54 - x), 7, r() * 0.2 - 0.12); else if (x > 16 && x < 36) sillar(c, x, y, Math.min(10, 40 - x), 7, r() * 0.2 - 0.12);
    cojin(c, 15, 0, 28, 6, 3, M.nieve, 2, 0.12); mueble(c, 1, 23, 56, 6, 5, M.madera);
    c.suave(14, 38, 30, 27, 8, M.piedra[5]).suave(16, 40, 27, 25, 7, '#1a0f1c').rect(16, 50, 27, 15, '#1a0f1c'); fuego(c, 29, 55, 1.1); cilindro(c, 20, 61, 19, 4, M.oscura);
    cilindro(c, 7, 16, 4, 9, M.rojo); c.rect(8, 13, 2, 3, '#ffd86a'); esfera(c, 48, 20, 4.5, 5, M.azul);
  }),
  cajas: dibujo(38, 46, (c) => { const k = (x, y, w, f, a) => { mueble(c, x, y, w, f, a, M.carton); const m = x + Math.floor(w / 2) - 2; c.rect(m, y, 4, f, M.crema[5]).rect(m, y + f, 4, 6, M.crema[3]); }; k(18, 24, 19, 7, 14); k(1, 21, 19, 8, 16); k(9, 3, 18, 8, 13); }),
  lenera: dibujo(68, 58, (c) => {
    c.rect(5, 18, 58, 36, M.oscura[0]);
    for (let f = 0; f < 5; f++) for (let i = 0; i < 7 - (f % 2); i++) { const [x, y] = [12 + i * 7.3 + (f % 2) * 3.6, 49 - f * 6]; esfera(c, x, y, 3.8, 3.4, M.madera, -0.05); c.ellipse(x - 0.3, y - 0.3, 2.4, 2.1, M.clara[4]).ellipse(x, y, 1, 1, M.clara[2]); }
    for (const x of [2, 61]) cilindro(c, x, 14, 5, 43, M.madera);
    frente(c, 2, 53, 64, 4, M.madera); frente(c, 1, 15, 66, 7, M.madera); cojin(c, 0, 1, 68, 17, 7, M.nieve, 6, 0.14); for (const x of [10, 24, 52]) c.rect(x, 18, 1, 4, M.agua[5]).rect(x + 1, 18, 1, 2, M.agua[4]);
  }),
  fuente: dibujo(84, 92, (c) => {
    const taza = (cy, rx, ry, canto) => {
      for (let y = Math.floor(cy); y <= cy + ry + canto; y++) for (let x = Math.ceil(41.5 - rx); x <= 41.5 + rx; x++) {
        const n = (x - 41.5) / rx;
        if (y - canto <= cy + ry * Math.sqrt(Math.max(0, 1 - n * n))) c.px(x, y, tono(M.piedra, 0.58 - 0.34 * n - 0.12 * ((y - cy) / (ry + canto)), x, y));
      }
      c.ellipse(41.5, cy, rx, ry, M.piedra[4]).ellipse(41.5, cy - 0.5, rx - 1, ry - 0.7, M.piedra[5]).ellipse(41.5, cy, rx - 5, ry - 2.6, M.agua[1]).ellipse(41.5, cy + 1.4, rx - 6, ry - 3.4, M.agua[3]);
      for (let i = 0; i < rx / 4; i++) c.rect(41.5 - rx * 0.55 + ruido(i, cy, 5) * rx, cy + (ruido(i, cy, 6) - 0.3) * (ry - 4), 5, 1, M.agua[5]);
    };
    const hielos = (cy, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 3.14; const [x, y] = [41.5 + Math.cos(a) * rx * 0.98, cy + Math.sin(a) * ry + 3]; const l = 4 + ruido(i, n, 7) * 8; for (let j = 0; j < l; j++) c.px(x, y + j, M.agua[5]).px(x + 1, y + j * 0.6, M.agua[3]); } };
    taza(68, 40, 15, 8); cilindro(c, 34, 42, 15, 27, M.piedra); c.ellipse(41.5, 69, 10, 3.4, M.piedra[1]); cilindro(c, 32, 63, 19, 5, M.piedra);
    taza(40, 25, 8, 4); hielos(40, 25, 8, 12); cilindro(c, 37, 20, 9, 21, M.piedra); taza(20, 14, 5, 3); hielos(20, 14, 5, 8);
    cilindro(c, 40, 7, 4, 12, M.agua); esfera(c, 41.5, 7, 6, 5.5, M.agua, 0.2); esfera(c, 40, 4, 3, 3, M.nieve, 0.2);
    for (const [x, y, a] of [[13, 60, 9], [68, 76, 9], [58, 36, 7], [30, 18, 4]]) esfera(c, x, y, a, 3, M.nieve, 0.15);
  }),
  escalerilla: dibujo(24, 34, (c) => { for (const x of [3, 18]) cilindro(c, x, 2, 3, 30, M.metal); for (const y of [13, 20, 27]) c.rect(6, y, 12, 1, M.metal[5]).rect(6, y + 1, 12, 2, M.metal[1]); }),
  muneco_nieve: muneco({ nariz: true, bufanda: true }),
  muneco_sin_nada: muneco({ regalo: true }),
  muneco_con_nariz: muneco({ nariz: true, regalo: true }),
  muneco_con_bufanda: muneco({ bufanda: true, regalo: true }),
  trineo: dibujo(44, 28, (c) => { for (const y of [22, 25]) { c.rect(3, y, 36, 1, M.oro[4]).rect(3, y + 1, 36, 1, M.oro[1]); } c.rect(39, 15, 2, 10, M.oro[3]).rect(37, 14, 3, 2, M.oro[4]); for (const x of [8, 30]) cilindro(c, x, 15, 3, 9, M.oscura); mueble(c, 2, 5, 36, 9, 7, M.rojo); for (const y of [8, 11]) c.rect(3, y, 33, 1, M.rojo[2]); esfera(c, 12, 6, 7, 3, M.nieve, 0.15); }),
  farola: dibujo(20, 60, (c) => { esfera(c, 9.5, 56, 6, 3, M.hierro); cilindro(c, 6, 50, 8, 5, M.hierro); cilindro(c, 8, 20, 4, 31, M.hierro); cilindro(c, 5, 18, 10, 3, M.hierro); c.rect(5, 7, 10, 12, '#ffc65a').rect(6, 8, 6, 9, '#ffe39a').rect(7, 9, 3, 6, '#fffbe0').rect(9, 7, 1, 12, M.hierro[2]); frente(c, 3, 5, 14, 3, M.hierro); cojin(c, 3, 1, 14, 5, 3, M.nieve, 2, 0.15); cojin(c, 4, 26, 6, 5, 2, M.rojo, 2); cojin(c, 10, 26, 6, 5, 2, M.rojo, 2); c.rect(6, 31, 2, 6, M.rojo[2]).rect(12, 31, 2, 5, M.rojo[2]); }),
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
