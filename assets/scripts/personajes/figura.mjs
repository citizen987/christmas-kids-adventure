/** Una persona entera: cuerpo, ropa y pasos en volumen, y la cara pintada encima. */
import { ruido, Lienzo } from '../lienzo.mjs';
import { barra, bola, bloque, girar, inclinar, pintar, torno } from '../modelo.mjs';
import { P } from '../paleta.mjs';
import { M, contorno, mezcla } from '../volumen.mjs';
import { C, CAMARA, GRADOS, S, UN_PIXEL } from './camara.mjs';
import { PIEL, cabeza } from './cabeza.mjs';
import { GESTOS } from './gestos.mjs';
import { PATINANDO, SALIENTE } from './patinaje.mjs';
import { AIRE, HABLA_A, HABLA_B, PARPADEO, QUIETO } from './posturas.mjs';

const [W, H] = [38, 50];

/** Altura del centro de la cabeza. */
export const centro = (o) => o.pierna + o.cuerpo + o.cabeza[2] - 0.6;

/** Material de la ropa en cada punto: grecas, solapas, delantal o flores. */
const tela = (o) => (x, y, z) => {
  const t = (z - o.pierna) / o.cuerpo;
  const g = (z - o.pierna - (o.sube ?? 0)) / (o.cuerpo - (o.sube ?? 0)); // La greca sube entera al respirar
  if (o.greca && g > 0.42 && g < 0.72) {
    const i = Math.round(Math.atan2(x, y) * o.hombros * 0.9);
    const fila = Math.floor((g - 0.42) * (o.cuerpo - (o.sube ?? 0)));
    if ((i + fila) % 2 === 0) return o.greca;
  }
  if (o.chaleco && (y < 0 || abs(x) > 1.6 + 2.2 * max(0, t - 0.45))) return o.chaleco;
  if (o.chaleco && abs(x) < 0.7 && y > 0 && abs((t * 4) % 1 - 0.5) < 0.16) return M.oro;
  if (o.chaqueta && (y < 0 || abs(x) > 2.4)) return o.flores && ruido(Math.round(x), Math.round(z + y), 8) > 0.86 ? o.flores : o.chaqueta;
  if (o.delantal && y > 0 && abs(x) < (t > 0.55 ? 2.8 : 4.6) && t < 0.86) return o.delantal;
  return null;
};
const { abs, hypot, max } = Math;

/** La misma persona sentada: el tronco baja hasta el asiento, que queda a esta altura. */
const ASIENTO = 9;
const sentada = (o) => ({ ...o, pierna: ASIENTO, sentada: true, falda: null, muslo: o.falda ?? o.pantalon });

/** Coge aire: el tronco crece y sube la cabeza un píxel. */
const inspira = (o) => ({ ...o, cuerpo: o.cuerpo + UN_PIXEL, sube: UN_PIXEL });

/** Piezas del cuerpo. `izq` y `der`, cuánto adelanta cada pie; `gesto`, dónde van las manos si no están en reposo. */
export function cuerpo(o, izq = 0, der = 0, gesto = {}) {
  const { pierna, cuerpo: alto, hombros, barriga } = o;
  const cadera = barriga * 0.42;
  const grueso = max(1.7, barriga * 0.36);
  const paso = o.pierna * 0.34;
  const manga = o.chaqueta ?? o.ropa;
  // Sentada: muslos hacia delante y pantorrillas colgando; a los niños no les llegan los pies al suelo.
  const pata = o.sentada ? (i) => {
    const [x, y, z] = [i * cadera * 1.1, barriga * 0.3 + 5, pierna + 0.6];
    const pie = o.nino ? 3.6 : 1.4;
    return [barra(o.muslo, [i * cadera, 0, z], [x, y, z], grueso + 0.2), barra(o.pantalon, [x, y, z], [x, y + 0.6, pie + 0.6], grueso * 0.9), bola(o.zapato, [x, y + 1.8, pie], [grueso + 0.2, grueso + 1.2, 1.6])];
  } : o.pies ? (i) => {
    // Patinando, cada pie va por su lado.
    const [x, y, z] = o.pies[i < 0 ? 0 : 1];
    return [barra(o.pantalon, [i * cadera, 0, pierna + 1], [x, y, z + 1.8], grueso), bola(o.zapato, [x, y + 0.9, z + 1.4], [grueso + 0.3, grueso + 1.2, 1.7])];
  } : (i, d) => [
    barra(o.pantalon, [i * cadera, 0, pierna + 1], [i * cadera, d * paso, 1.8], grueso),
    bola(o.zapato, [i * cadera, d * paso + 0.9, 1.4], [grueso + 0.3, grueso + 1.2, 1.7]),
  ];
  const brazo = (i, d) => {
    const [x, z] = [i * (hombros + 0.3), pierna + alto - 2.4];
    const lado = gesto[i < 0 ? 'izq' : 'der'];
    const mano = lado ? [i * lado[0] * hombros, barriga * 0.3 + lado[1], pierna + alto * lado[2] + 1.7] : o.sentada ? [i * hombros * 0.75, barriga * 0.74 + 3, pierna + alto * 0.36] : [i * (max(hombros, barriga * 0.92) + 1.5), d * paso * 0.9 + 0.8, pierna + alto * 0.24];
    // En un gesto, la mano sigue la línea del brazo; en reposo, cuelga.
    const largo = hypot(mano[0] - x, mano[1], mano[2] - z) / 2.2;
    const dedos = lado ? [mano[0] + (mano[0] - x) / largo, mano[1] + mano[1] / largo, mano[2] + (mano[2] - z) / largo] : [mano[0], mano[1] + 0.2, mano[2] - 1.7];
    return [barra(manga, [x, 0, z], mano, o.nino ? 1.5 : 1.75), bola(PIEL, dedos, (o.nino ? 1.45 : 1.6) + (lado ? 0.25 : 0))];
  };
  // Hombros redondeados arriba; las barrigas se recogen por abajo.
  const silueta = (t) => (barriga + (hombros - barriga) * Math.min(1, t * 1.1) ** 1.6) * (t > 0.8 ? 1 - 1.9 * (t - 0.8) ** 1.4 * 1.6 : t < 0.18 ? 0.86 + 0.8 * t : 1);
  return [
    ...pata(-1, izq), ...pata(1, der), ...brazo(-1, der), ...brazo(1, izq),
    torno(o.ropa, [0, 0, pierna], alto, silueta, { color: tela(o) }, 0.74),
    ...(o.falda ? [torno(o.falda, [0, 0, pierna * 0.55], pierna * 0.6, (t) => barriga * (1.24 - 0.26 * t), { tono: (x) => (Math.round(x) % 3 ? 0 : -0.12), color: (x, y) => (o.delantal && y > 0 && abs(x) < 4.2 ? o.delantal : null) }, 0.8)] : []),
    ...(o.bufanda ? [torno(o.bufanda, [0, 0.4, pierna + alto - 2.3], 3, hombros * 0.72, {}, 0.9), bloque(o.bufanda, [2.4, hombros * 0.72, pierna + alto - 7.4], [3, 1.6, 6.6], 0.7, { color: (x, y, z) => (z < pierna + alto - 6 ? M.blanco : null) })] : []),
    ...cabeza(o, centro(o)),
  ];
}

export function persona(quien, dir, n, asiento = false) {
  const postura = asiento ? sentada(quien) : quien;
  const o = n === AIRE ? inspira(postura) : postura;
  const c = new Lienzo(W, H);
  const pie = H - 3;
  const [izq, der] = asiento ? [0, 0] : [[0, 0], [1, -1], [-1, 1]][n] ?? [0, 0];
  const bote = izq ? 1 : 0;
  const gesto = GESTOS[o.gesto][[HABLA_A, HABLA_B].indexOf(n)] ?? {};
  // De perfil se ve el brazo de este lado: que sea el que se mueve.
  const visto = dir === 'side' ? { izq: gesto.der, der: gesto.izq } : gesto;
  pintar(c, girar(cuerpo(o, izq, der, visto), GRADOS[dir]), W / 2, pie - bote, CAMARA);
  if (dir !== 'up') cara(c, o, dir === 'side', pie - bote, n);
  return contorno(c);
}

/** Alguien patinando: agachado, echado hacia delante y con los brazos abiertos. `n`, de `patinaje.mjs`. */
export function patinador(quien, dir, n) {
  const { pies, manos, agacha } = PATINANDO[n];
  const o = { ...quien, pierna: quien.pierna - agacha, pies };
  const c = new Lienzo(W, H);
  const pie = H - 3;
  // De perfil la figura gira y se ve el otro brazo: los dos hacen lo suyo.
  pintar(c, girar(inclinar(cuerpo(o, 0, 0, manos), SALIENTE, o.pierna), GRADOS[dir]), W / 2, pie, CAMARA);
  const avance = SALIENTE * (centro(o) - o.pierna);
  if (dir === 'side') cara(c, o, true, pie, QUIETO, Math.round(avance));
  else if (dir === 'down') cara(c, o, false, pie + Math.round(avance * S), QUIETO);
  return contorno(c);
}

/** Ojos, gafas y boca, píxel a píxel: a este tamaño no pueden salir del modelo. */
function cara(c, o, lado, pie, n, avance = 0) {
  const parpadeo = n === PARPADEO;
  const abierta = n === HABLA_A;
  const [rx, ry, rz] = o.cabeza;
  const y = Math.round(pie + ry * 0.95 * S - (centro(o) - rz * 0.02) * C) - 1;
  const cx = W / 2 + avance;
  const ojo = o.nino ? 3 : 2;
  const sitios = lado ? [cx + Math.round(ry) - 4] : [cx - 4, cx + 2];
  for (const [i, x] of sitios.entries()) {
    if (o.gafas) {
      c.rect(x - 1, y - 1, 4, 4, o.gafas).rect(x, y, 2, 2, '#fff4e8');
      if (lado) c.rect(x - 5, y, 4, 1, o.gafas);
    }
    const dentro = i ? x : x + 1; // La pupila, hacia la nariz
    if (parpadeo) c.rect(x, y + 1, 2, 1, o.gafas ? PIEL[2] : P.linea);
    else if (o.gafas) c.px(lado ? x + 1 : dentro, y + 1, P.linea).px(lado ? x + 1 : dentro, y, o.ojos);
    else c.rect(x, y - (ojo - 2), 2, ojo, P.linea).px(x, y - (ojo - 2), '#ffffff');
    if (!o.gafas && !o.nino) c.rect(x, y - 2, 2, 1, o.cejas);
  }
  if (o.gafas && !lado) c.rect(cx - 1, y, 2, 1, o.gafas);
  const by = y + (o.nino ? 4 : 5);
  // La boca abierta: un hueco oscuro bajo el labio.
  const boca = (x) => { c.rect(x, by, 2, 1, o.barba ? '#f0a898' : o.labios ?? P.rojoO); if (abierta) c.rect(x, by, 2, 2, '#5a1626').px(x, by + 1, '#e8788a').px(x + 1, by + 1, '#e8788a'); };
  if (lado) return boca(cx + Math.round(ry) - 3);
  if (o.nino) for (const x of [cx - 6, cx + 4]) c.rect(x, y + 2, 2, 1, mezcla(PIEL[3], '#e8606a', 0.42));
  boca(cx - 1);
  if (o.nino) c.px(cx - 2, by - 1, PIEL[1]).px(cx + 1, by - 1, PIEL[1]);
}
