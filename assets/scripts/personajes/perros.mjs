/** Los dos bulldogs franceses, en volumen: de pie, sentado y dormido. Miran hacia `y`. */
import { pelota, regalo } from '../efectos.mjs';
import { Lienzo, ruido } from '../lienzo.mjs';
import { barra, bola, girar, llevar, mullido, pintar } from '../modelo.mjs';
import { P } from '../paleta.mjs';
import { M, contorno, rampa } from '../volumen.mjs';
import { CAMARA, GRADOS, UN_PIXEL, proyectar } from './camara.mjs';
import { AIRE, HABLA_A, HABLA_B, PARPADEO, PASO_A, PASO_B } from './posturas.mjs';

const { abs, hypot, max } = Math;
const NEGRO = rampa('#3b3036', '#140c1a', '#a89a9c');

const PERROS = {
  // Canela, con el lomo tostado, antifaz y orejas negros y la pechera blanca
  zuco: { pelo: rampa('#cf9f68', '#3a1c2c'), lomo: rampa('#94683f', '#2a1426'), mancha: NEGRO, oreja: NEGRO, dentro: rampa('#6e5358'), pechera: M.blanco, collar: M.rojo, ojeras: 2.5, hocico: 1 },
  // Blanco, con ojeras y morro oscuros, orejas moteadas y los dientes de abajo fuera
  siro: { pelo: rampa('#efe8e0', '#6a5c80', '#ffffff'), lomo: rampa('#e6d6bf', '#6a5c80', '#ffffff'), mancha: rampa('#6a5a5e', '#1c1020'), oreja: rampa('#e8dcd8', '#5a4a70', '#ffffff'), dentro: rampa('#e2a4a4'), pechera: M.blanco, collar: M.verde, ojeras: 2, hocico: 0.6, motas: true, dientes: true },
};

/** Cabeza con el centro en `c`. */
const cabeza = (o, [cx, cy, cz]) => {
  const cerca = (x, y, z) => Math.min(...[-1, 1].map((i) => hypot((x - i * 4.3) * 0.95, z - 0.9)));
  const oreja = (i) => {
    const e = { m: o.oreja, d: (x, y, z) => {
      const t = (z - 3) / 6; // 0 en la base, 1 en la punta
      const eje = i * (4.7 + 1.5 * t);
      const r = 2.3 * Math.sqrt(max(0.03, 1 - max(0, t) ** 2.2));
      return max(hypot(x - eje, (y + 0.6) * 1.7) - r, z - 9.2, 2 - z) * 0.6;
    }, color: (x, y, z) => {
      if (y < 0.1 || abs(x - i * (4.7 + (1.5 * (z - 3)) / 6)) > 1.4 || z > 8) return null;
      return o.motas && ruido(Math.floor(x * 0.9), Math.floor(z * 0.8), 5) > 0.56 ? NEGRO : o.dentro;
    } };
    return e;
  };
  return llevar([
    mullido(o.pelo, [0, 0, 0], [8, 5.8, 5.8], 2.7, {
      color: (x, y, z) => (y > 0 && cerca(x, y, z) < o.ojeras ? o.mancha : null),
      tono: (x, y, z) => (y > 1 && z > 2.6 && abs(abs(x) - 1.1) < 0.5 ? -0.14 : 0.05), // Arrugas de la frente
    }),
    // Morro chato con dos belfos, nariz y barbilla
    ...[-1, 1].map((i) => mullido(o.mancha, [i * 2.2, 4.9, -2.2], [3.1, 2.3, 2.7], 2.2, { color: (x, y, z) => (hypot(x, (z + 1.4) * 1.1) > 3.9 + o.hocico ? o.pelo : null) })),
    bola(o.dientes ? o.mancha : NEGRO, [0, 4.8, -4.2], [3, 1.9, 1.4]), bola(NEGRO, [0, 6.9, -0.3], [1.8, 1, 1.1], { fino: true, tono: () => 0.06 }),
    oreja(-1), oreja(1),
  ], [cx, cy, cz]);
};

const pelaje = (o) => (x, y, z) => (y > 4 && abs(x) < 3.8 && z < 11 ? o.pechera : z > 10.4 + 0.2 * abs(x) && y < 3.5 ? o.lomo : null);
const pata = (o, x, y, z, d, m = o.pelo) => [barra(m, [x, y, z], [x * 1.05, y + d, 1.7], 2.1), bola(m, [x * 1.05, y + d + 0.7, 1.2], [2.3, 2.6, 1.3])];
const collar = (o, [x, y, z]) => [mullido(o.collar, [x, y, z], [6.9, 5, 1.5], 2.6), bola(M.oro, [x, y + 5, z - 1.4], 1.3, { fino: true })];

/** Lo que cambia de un fotograma a otro: patas, aire en el pecho, y cola, que en estos perros mueve medio cuerpo. */
const momento = (n) => ({ a: 0, b: 0, aire: 0, cola: 0, ...{ [PASO_A]: { a: 2.4, b: -2.4 }, [PASO_B]: { a: -2.4, b: 2.4 }, [AIRE]: { aire: UN_PIXEL }, [HABLA_A]: { cola: -1 }, [HABLA_B]: { cola: 1 } }[n] });

/** Postura: piezas y dónde queda el centro de la cabeza. */
const dePie = (o, { a, b, aire, cola } = momento(0)) => ({ c: [0, 7.4, 14 + aire], piezas: [
  mullido(o.pelo, [cola * 1.3, -2.4, 7.2 + aire * 0.4], [6.4, 7.2, 5], 2.4, { color: pelaje(o) }), mullido(o.pelo, [0, 3.6, 7.4 + aire * 0.6], [7.3, 4.8, 5.6], 2.4, { color: pelaje(o) }),
  ...pata(o, -4.6, 4.6, 5, a), ...pata(o, 4.6, 4.6, 5, b), ...pata(o, -4.2, -6.6, 5, b), ...pata(o, 4.2, -6.6, 5, a),
  bola(o.lomo, [cola * 4, -9.4, 9.4 + abs(cola) * 1.2], [1.4, 1.5, 1.4]), ...collar(o, [0, 5, 10 + aire]), ...cabeza(o, [0, 7.4, 14 + aire]),
] });
const sentado = (o, { aire, cola } = momento(0)) => ({ c: [0, 4.4, 16.4 + aire], piezas: [
  mullido(o.pelo, [cola, -2, 6.4], [7, 5.8, 6.6], 2.4, { color: (x, y, z) => (y > 2 && abs(x) < 3 ? o.pechera : y < -2 && z > 7 ? o.lomo : null) }), mullido(o.pelo, [0, 0.6, 9.6 + aire * 0.7], [6.8, 4.6, 4], 2.3, { color: (x, y) => (y > 2 && abs(x) < 3 ? o.pechera : null) }),
  ...pata(o, -3.6, 4, 7, 0.6), ...pata(o, 3.6, 4, 7, 0.6), ...[-1, 1].flatMap((i) => [bola(o.pelo, [i * 6, 0, 3.4], [2.6, 4.4, 3.4]), bola(o.pelo, [i * 7, 4.6, 1.3], [1.9, 2.4, 1.3])]),
  bola(o.lomo, [cola * 4, -7.4, 3 + abs(cola)], 1.5), ...collar(o, [0, 2.2, 12.4 + aire]), ...cabeza(o, [0, 4.4, 16.4 + aire]),
] });

/** Ojos y boca, píxel a píxel. */
function cara(c, o, [cx, cy, cz], dir, a, cerrados, contento = false) {
  if (dir === 'up') return;
  const lado = dir === 'side';
  const en = (x, y, z) => { const [i, j] = proyectar(lado ? [cy + y, -cx - x, cz + z] : [cx + x, cy + y, cz + z], a); return [Math.round(i - 0.5), Math.round(j - 0.5)]; };
  for (const i of lado ? [-1] : [-1, 1]) {
    const [x, y] = lado ? en(-7.4, 3.2, 0.9) : en(i * 4.3, 5, 0.9);
    const X = i < 0 && !lado ? x - 1 : x;
    if (cerrados) c.rect(X, y + 1, 2, 1, o.dientes ? P.linea : M.oro[5]);
    else c.rect(X, y - 1, 2, 3, '#1a1018').px(X, y - 1, '#ffffff').px(X + 1, y + 1, '#8a5a3c');
  }
  // La lengua fuera, por debajo del morro
  if (contento) { const [x, y] = lado ? en(-0.6, 5.6, -5) : en(0, 6, -5); c.rect(x - 1, y, 3, 2, '#f08a98').rect(x - 1, y + 2, 2, 1, '#d8607a').px(x, y, '#d8607a'); }
  if (o.dientes) { const [x, y] = lado ? en(-1, 6.4, -3.6) : en(0, 6, -3.7); if (lado) c.px(x - 1, y, '#fffaf0'); else c.px(x - 1, y, '#fffaf0').px(x + 1, y, '#fffaf0'); }
}

const [W, H] = [34, 30];

function perro(o, dir, n, postura = dePie(o, momento(n))) {
  const c = new Lienzo(W, H);
  const a = [W / 2, dir === 'down' ? H - 6 : H - 4];
  pintar(c, girar(postura.piezas, GRADOS[dir]), ...a, CAMARA);
  cara(c, o, postura.c, dir, a, n === PARPADEO, n === HABLA_A || n === HABLA_B);
  return contorno(c);
}

/** Pega `b` encima de `a` respetando lo transparente. */
const encima = (a, b, dx, dy) => {
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.alpha(x, y) && x + dx >= 0 && x + dx < a.w && y + dy >= 0 && y + dy < a.h) a.data.set(b.data.subarray((y * b.w + x) * 4, (y * b.w + x) * 4 + 4), ((y + dy) * a.w + x + dx) * 4);
  return a;
};

/** Zuco sentado encima del regalo rojo, que no se ve bien hasta que se levanta. */
function zucoSentado(dir, n) {
  const caja = regalo(M.rojo, M.oro);
  const c = encima(new Lienzo(W, 42), caja, Math.round((W - caja.w) / 2), 42 - caja.h);
  return encima(c, perro(PERROS.zuco, dir, n, sentado(PERROS.zuco, momento(n))), 0, 1);
}

/** Sentado en una silla, con el lomo a la altura de los demás. */
const enSilla = (o, dir, n) => encima(new Lienzo(W, 36), perro(o, dir, n, sentado(o, momento(n))), 0, 1);

/** Siro dormido de lado, abrazado al regalo azul. Igual desde cualquier lado; solo respira. */
function siroDormido(n) {
  const { aire } = momento(n);
  const o = PERROS.siro;
  const [w, h] = [44, 30];
  const perro = new Lienzo(w, h);
  const a = [22, 23];
  const c = [-9, 4, 6];
  pintar(perro, [
    mullido(o.pelo, [5, -1, 4.8 + aire * 0.5], [11, 6, 4.8 + aire * 0.6], 2.4, { color: (x, y, z) => (z > 7.6 && x > 4 ? o.lomo : null) }), bola(o.pelo, [12.6, 1, 4.6 + aire * 0.4], [5.4, 5.6, 4.8 + aire * 0.4]), bola(o.lomo, [18, -1, 5], 1.4),
    barra(o.pelo, [0, 5, 3], [8, 8, 1.8], 1.8), bola(o.pelo, [9, 8, 1.8], [2.4, 1.9, 1.7]), barra(o.pelo, [13, 5, 2.4], [18, 6, 1.6], 1.8), ...collar(o, [-5, 2, 4]).slice(0, 1), ...cabeza(o, c),
  ], ...a, CAMARA);
  cara(perro, o, c, 'down', a, true);
  const caja = regalo(M.azul, M.blanco);
  return encima(encima(new Lienzo(w, h), caja, 23, 0), contorno(perro), 0, 0);
}

/** Siro con la pelota delante. El dibujo va centrado en Siro. */
function siroConPelota(dir, n) {
  const bolita = new Lienzo(56, H);
  pelota(bolita, 43, H - 7, 3.6);
  return encima(encima(new Lienzo(56, H), perro(PERROS.siro, dir, n), 11, 0), contorno(bolita), 0, 0);
}

/** Una postura de cada uno: vista y fotograma. */
export const perros = (dir, n) => ({
  zuco: perro(PERROS.zuco, dir, n), siro: perro(PERROS.siro, dir, n),
  zuco_en_silla: enSilla(PERROS.zuco, dir, n), siro_en_silla: enSilla(PERROS.siro, dir, n),
  zuco_sentado: zucoSentado(dir, n), siro_dormido: siroDormido(n), siro_con_pelota: siroConPelota(dir, n),
});

/** Cara de los diálogos. */
const retrato = (o) => {
  const c = new Lienzo(44, 44);
  const camara = { ...CAMARA, altura: 8, escala: 2.05 };
  const { piezas, c: centro } = dePie(o);
  const a = [22, 25 + (centro[2] - centro[1] * 0.14) * 2.03];
  pintar(c, piezas, ...a, camara);
  for (const i of [-1, 1]) {
    const x = 22 + i * 8.8 - 3;
    c.round(Math.floor(x), 20, 6, 6, '#1a1018').rect(Math.floor(x) + 1, 23, 4, 2, '#7a4c34').rect(Math.floor(x) + 2, 22, 2, 2, '#1a1018').rect(Math.floor(x) + 1, 21, 2, 2, '#ffffff');
  }
  // Pliegue del morro y boca
  c.rect(21, 28, 2, 4, '#1e131c').rect(17, 32, 10, 1, '#1e131c').rect(15, 33, 2, 1, '#1e131c').rect(27, 33, 2, 1, '#1e131c');
  if (o.dientes) for (const x of [18, 20, 23, 25]) c.rect(x, 31, 1, 1, '#fffaf0');
  return contorno(c);
};
export const retratosPerros = () => ({ zuco: retrato(PERROS.zuco), siro: retrato(PERROS.siro) });
