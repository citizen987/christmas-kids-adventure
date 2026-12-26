/** Plantas, puertas y rastros del jardín. */
import { manchas, ruido } from './lienzo.mjs';
import { M, cilindro, cojin, dibujo, esfera, tono } from './volumen.mjs';

/** Abeto por pisos: cada uno da sombra al de abajo y guarda nieve por el lado de la luz; más cuanto más `nevado`. */
export const abeto = (w, h, pisos, semilla, nevado = 0) => dibujo(w, h, (c) => {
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
        const nieve = manchas(x + k * 31, y0 + j * 1.6, w / 8, semilla + 7) + (0.5 - abajo) * 0.75 - n * 0.32 > 0.74 - nevado && abajo < 0.86;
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
  /** Pisadas redondas, por parejas y con pelos verdes: rodean la fuente y acaban en la puerta. */
  huellas_redondas: dibujo(72, 92, (c) => {
    const ruta = [[62, 86], [64, 74], [62, 62], [55, 51], [46, 42], [36, 34], [26, 27], [16, 19], [10, 8]];
    ruta.forEach(([a, b], i) => {
      const [u, v] = ruta[i + 1] ?? [8, -2];
      const l = Math.hypot(u - a, v - b);
      const lado = i % 2 ? 3.4 : -3.4;
      const [x, y] = [a - ((v - b) / l) * lado, b + ((u - a) / l) * lado];
      c.ellipse(x, y, 5, 3.8, '#ffffff').ellipse(x, y, 4.2, 3.1, '#4a689e').ellipse(x + 0.6, y + 0.8, 3, 1.8, '#6d8fc4');
      for (const [k, m, color] of [[5, -2, '#6cc04a'], [6, -3, '#438c3c'], [6, -2, '#98dd62'], [6, -1, '#6cc04a'], [7, -2, '#438c3c'], [7, -4, '#438c3c']]) c.px(Math.round(x) + k, Math.round(y) + m, color);
    });
  }, false),
  huellas: dibujo(36, 24, (c) => { for (const [x, y] of [[4, 18], [10, 12], [17, 15], [22, 8], [29, 10], [31, 3]]) c.ellipse(x, y, 3, 2.2, '#ffffff').ellipse(x, y, 2.5, 1.8, '#a9c0de').ellipse(x + 0.5, y + 0.6, 1.8, 1, '#c6d7ec'); }, false),
  /** Bajo y con los barrotes separados: detrás se tiene que ver a quien pase. */
  porton: dibujo(92, 50, (c) => {
    const alto = (x) => 17 - Math.round(Math.sin(Math.min(1, Math.min(x, 91 - x) / 44) * Math.PI / 2) * 13);
    for (const d of [9, 18, 27, 36]) for (const x of [45 - d, 45 + d]) cilindro(c, x, alto(x) + 1, 2, 46 - alto(x), M.hierro);
    for (let x = 3; x < 89; x++) { const y = alto(x); c.px(x, y, M.hierro[5]).rect(x, y + 1, 1, 2, M.hierro[2]); if (y < 11) c.rect(x, y - 2, 1, 2, M.nieve[5]); }
    for (const y of [30, 44]) c.rect(3, y, 86, 1, M.hierro[5]).rect(3, y + 1, 86, 2, M.hierro[2]);
    cilindro(c, 44, 4, 4, 44, M.hierro);
    for (const x of [23, 68]) { for (let t = 0; t < 6.3; t += 0.07) c.px(x + Math.cos(t) * 6, 21 + Math.sin(t) * 6, M.oro[Math.sin(t + 0.8) < 0 ? 5 : 2]); esfera(c, x, 21, 2, 2, M.oro); }
    esfera(c, 45.5, 31, 5, 5.5, M.hierro); esfera(c, 45.5, 31, 2.4, 2.6, M.oro);
  }),
});
