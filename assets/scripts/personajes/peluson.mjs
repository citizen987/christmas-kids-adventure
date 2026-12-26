/** El Pelusón: una bola de pelo con patitas, dos mechones, ojos saltones y bufanda a rayas. */
import { Lienzo, ruido } from '../lienzo.mjs';
import { barra, bola, girar, llevar, pintar, rodar } from '../modelo.mjs';
import { P } from '../paleta.mjs';
import { M, contorno, esfera, rampa } from '../volumen.mjs';
import { CAMARA, GRADOS, UN_PIXEL, proyectar } from './camara.mjs';
import { AIRE, HABLA_A, HABLA_B, PARPADEO } from './posturas.mjs';

export const PELO = rampa('#6cc04a', '#123c40', '#eaff9a');
const PATA = rampa('#e2933a');
const { atan2, hypot, max, abs, sin } = Math;
const [W, H] = [32, 36];
const Z = 13.4;
export const OJOS = [-1, 1].map((i) => [i * 3.9, 7.4, Z + 3.4]);
const R = 11;

/** Mechones que caen: puntas en la silueta y vetas claras y oscuras. */
const pelaje = {
  m: PELO,
  d: (x, y, z) => {
    const l = hypot(x, y, z - Z);
    const a = atan2(x, y);
    const b = (z - Z) / R;
    const punta = abs(sin(a * 6.5 + b * 3)) * abs(sin(b * 7 + a * 2));
    return (l - R * 0.92 - punta * 1.7) * 0.55;
  },
  tono: (x, y, z) => (ruido(Math.round(atan2(x, y) * 7), Math.round((z + abs(x) * 0.25) / 2.4), 9) - 0.5) * 0.42 + 0.05,
};

/** Recién peinado: pelo liso, con raya a un lado y surcos del peine. */
const peinado = {
  m: PELO,
  d: (x, y, z) => (hypot(x, y, z - Z) - R * 0.98) * 0.9,
  tono: (x, y, z) => (z > Z + 2 && abs(x + 3.6 - (Z + R - z) * 0.12) < 0.7 ? -0.3 : 0.05 + 0.13 * sin(atan2(x + 3.6, max(1, z - Z + 6)) * 17)),
};
const tupe = [bola(PELO, [2.6, 3.4, Z + R - 0.6], [6.4, 4.4, 2.8], { tono: (x) => 0.12 + 0.12 * sin(x * 2.2) }), bola(PELO, [8, 4.6, Z + R - 1.6], [2.4, 2.6, 2.6], { tono: () => 0.2 })];
/** Mechones de la coronilla. */
const mechones = [barra(PELO, [-1, 0, Z + R - 1], [-3.4, 0, Z + R + 6], 0.9), bola(PELO, [-3.8, 0, Z + R + 6.4], 1.5, { tono: () => 0.2 }), barra(PELO, [1, 0, Z + R - 1], [3, 0, Z + R + 3.6], 0.9), bola(PELO, [3.6, 0, Z + R + 4], 1.4, { tono: () => 0.2 })];

/** Sin las patas, que van aparte: así puede subir y bajar al respirar. `cerrados`: los dos ojos, o uno por uno. `manos`: cuánto las levanta. */
const tronco = (a, b, cerrados, liso, manos) => [
  ...(liso ? [peinado, ...tupe] : [pelaje, ...mechones]),
  ...[[-1, b], [1, a]].map(([i, d]) => bola(PELO, [i * (11 + manos * 0.25), d + 2.4 + manos * 0.3, 9.6 + manos], [2, 2.2, 3], { tono: () => 0.08 })),
  ...OJOS.map((s, i) => bola((Array.isArray(cerrados) ? cerrados[i] : cerrados) ? PELO : M.blanco, s, [3.5, 3.4, 3.9], { tono: () => 0.12 })),
  // Bufanda
  { m: M.morado, d: (x, y, z) => (hypot(max(0, abs(hypot(x, y) - 10.7) - 0.6), max(0, abs(z - 8.6 + 0.08 * y) - 0.7)) - 0.8) * 0.8, color: (x, y) => (((Math.round(atan2(x, y) * 4.4) % 2) + 2) % 2 ? M.oro : null) },
  barra(M.morado, [5.6, 10, 8], [7, 11, 2.6], 1.7, { color: (x, y, z) => (((Math.round(z / 1.6) % 2) + 2) % 2 ? M.oro : null) }),
];

export const modelo = (a, b, cerrados = false, liso = false, { aire = 0, manos = 0 } = {}) => [
  ...llevar(tronco(a, b, cerrados, liso, manos), [0, 0, aire]),
  ...[[-1, a], [1, b]].flatMap(([i, d]) => [barra(PATA, [i * 4.2, d, 4], [i * 4.4, d, 1.4], 1.5), bola(PATA, [i * 4.6, d + 1.4, 1.2], [2.6, 3, 1.4])]),
];

/** Boca con dos colmillos, a la escala `k`. */
export const boca = (c, x, y, k) => {
  c.rect(x - 4 * k, y, 8 * k, k, P.linea).rect(x - 5 * k, y - k, k, k, P.linea).rect(x + 4 * k, y - k, k, k, P.linea).rect(x - 3 * k, y + k, 6 * k, k, P.rojoO).rect(x - 3 * k, y + k, k, k, '#ffffff').rect(x + 2 * k, y + k, k, k, '#ffffff');
};

export function peluson(dir, n, liso = false) {
  const c = new Lienzo(W, H);
  const [a, b] = [[0, 0], [2.6, -2.6], [-2.6, 2.6]][n] ?? [0, 0];
  const aire = n === AIRE ? UN_PIXEL : 0;
  const manos = { [HABLA_A]: 6, [HABLA_B]: 3.4 }[n] ?? 0;
  const cerrados = n === PARPADEO;
  const pie = [W / 2, H - 4];
  pintar(c, girar(modelo(a, b, cerrados, liso, { aire, manos }), GRADOS[dir]), ...pie, CAMARA);
  if (dir === 'down') {
    for (const [x, y, z] of OJOS) {
      const [i, j] = proyectar([x * 0.82, y + 3.4, z + aire], pie).map(Math.round);
      if (cerrados) c.rect(i - 2, j + 1, 4, 1, P.linea).px(i - 3, j, P.linea).px(i + 2, j, P.linea);
      else c.rect(i - 1, j - 1, 2, 3, P.linea).px(i - 1, j - 1, '#ffffff');
    }
    const [i, j] = proyectar([0, 10.4, Z - 1.2 + aire], pie).map(Math.round);
    boca(c, i, j, 1);
    if (n === HABLA_A) c.rect(i - 2, j + 1, 4, 3, '#5a1626').rect(i - 1, j + 3, 2, 1, '#e8788a').px(i - 3, j + 1, '#ffffff').px(i + 2, j + 1, '#ffffff');
  } else if (dir === 'side') {
    const [i, j] = proyectar([10.4, 0, Z + 3.4 + aire], pie).map(Math.round);
    if (cerrados) c.rect(i - 3, j + 1, 3, 1, P.linea); else c.rect(i - 2, j - 1, 2, 3, P.linea);
    c.rect(i - 3, j + 6, 4, 1, P.linea).px(i - 1, j + 7, '#ffffff');
    if (n === HABLA_A) c.rect(i - 2, j + 7, 3, 2, '#5a1626').px(i - 1, j + 8, '#e8788a');
  }
  return contorno(c);
}

/** En su banqueta, que le deja a la altura de la mesa. */
export function pelusonSentado(dir, n, liso = false) {
  const c = new Lienzo(W, H + 3);
  c.paste(peluson(dir, n < 3 ? 0 : n, liso), 0, 0);
  return c;
}

/** Hecho una bola y de espaldas, en `n` de `total` posturas de una vuelta entera. */
export function rodando(n, total) {
  const c = new Lienzo(42, 36);
  pintar(c, rodar(girar(llevar(tronco(0, 0, true, false, -2), [0, 0, -2]), GRADOS.up), (n * 360) / total, Z - 2), 21, 32, CAMARA);
  return contorno(c);
}

/** Haciéndose pasar por un cojín: sin patas, aplastado y con los ojos cerrados. De vez en cuando abre uno. */
export function cojin(dir, n) {
  const c = new Lienzo(W, H);
  const pie = [W / 2, H - 4];
  const hundido = -3.4;
  const [espia, habla] = [n === AIRE, n === HABLA_A || n === HABLA_B];
  const cerrado = (i) => !(habla || (espia && i === 1));
  pintar(c, girar(llevar(tronco(0, 0, OJOS.map((_, i) => cerrado(i)), false, -1), [0, 0, hundido]), GRADOS[dir]), ...pie, CAMARA);
  if (dir === 'down') {
    OJOS.forEach(([x, y, z], k) => {
      const [i, j] = proyectar([x * 0.82, y + 3.4, z + hundido], pie).map(Math.round);
      if (cerrado(k)) c.rect(i - 1, j + 1, 2, 1, P.linea).px(i - 2, j, P.linea).px(i + 1, j, P.linea);
      else c.rect(i - 1, j - 1, 2, 3, P.linea).px(i - 1, j - 1, '#ffffff');
    });
    const [i, j] = proyectar([0, 10.4, Z - 1.2 + hundido], pie).map(Math.round);
    if (n === HABLA_A) boca(c, i, j, 1); else c.rect(i - 2, j, 4, 1, P.linea);
  } else if (dir === 'side') {
    const [i, j] = proyectar([10.4, 0, Z + 3.4 + hundido], pie).map(Math.round);
    if (cerrado(1)) c.rect(i - 3, j + 1, 3, 1, P.linea); else c.rect(i - 2, j - 1, 2, 3, P.linea);
    c.rect(i - 3, j + 6, 3, 1, P.linea);
  }
  return contorno(c);
}

/** El Pelusín: el mismo, a la mitad y con los ojos igual de grandes. */
export function mini(cerrados) {
  const k = 0.56;
  const c = new Lienzo(22, 24);
  const pie = [11, 21];
  pintar(c, modelo(0, 0, true), ...pie, { ...CAMARA, escala: k });
  for (const x of [7, 12]) {
    if (cerrados) c.rect(x, 13, 3, 1, P.linea);
    else c.rect(x, 11, 3, 4, '#ffffff').rect(x + (x < 10 ? 1 : 0), 12, 2, 2, P.linea).px(x + (x < 10 ? 1 : 0), 12, '#ffffff');
  }
  c.rect(10, 16, 2, 1, P.linea).px(9, 15, P.linea).px(12, 15, P.linea);
  return contorno(c);
}

/** Una pelusa: un montoncito de su pelo, con rizos y algún pelo suelto. */
export function pelusa() {
  const c = new Lienzo(16, 16);
  esfera(c, 4.5, 11, 3, 2.6, PELO); esfera(c, 11, 11, 3, 2.6, PELO, -0.06); esfera(c, 7.5, 9, 4.2, 4.2, PELO, 0.06);
  // Rizos
  for (const [x, y, t] of [[6, 7, 5], [7, 6, 5], [8, 6, 5], [9, 7, 2], [9, 8, 2], [8, 9, 2], [7, 9, 2], [3, 11, 1], [4, 12, 1], [5, 12, 1], [6, 11, 1], [10, 12, 1], [11, 12, 1], [12, 11, 1], [11, 10, 4], [4, 9, 5]]) c.px(x, y, PELO[t]);
  contorno(c);
  // Pelos sueltos
  for (const [x, y] of [[10, 4], [11, 3], [12, 3], [4, 5], [3, 4], [14, 9], [15, 8]]) c.px(x, y, PELO[2]);
  return c;
}
