/** Muebles: baño. */
import { objetos } from '../efectos.mjs';
import { Lienzo } from '../lienzo.mjs';
import { barra, bloque, bola, girar, llevar, pintar, retrato, torno, vaciar } from '../modelo.mjs';
import { M } from '../volumen.mjs';
import { animar } from './animado.mjs';
import { espuma, gotear, pintarEspuma, pintarSueltas } from './espuma.mjs';
import { desague } from './desague.mjs';

const VUELTA = Math.PI * 2;

const loza = { tono: (x, y) => (y > 3 ? 0.1 : 0) };

/** El patito, con el centro de su cuerpo en `x, y, z`. */
const patito = (x, y, z) => [
  bola(M.oro, [x, y, z], [4, 3, 2.7]), bola(M.oro, [x + 2.6, y + 0.4, z + 4], 2.5), bola(M.naranja, [x + 5.4, y + 1, z + 3.6], [1.6, 1.1, 0.7]), bola(M.carbon, [x + 3.8, y + 2.6, z + 4.8], 0.6),
];

/** Cuba vacía, con patas y grifo. */
const cuba = (dentro = M.blanco) => [
  vaciar(bloque(M.blanco, [0, 0, 4], [49, 27, 18], 7.5, loza), bloque(M.agua, [0, 0, 9], [42, 20, 30], 7), dentro),
  ...[-19, 19].flatMap((x) => [-8, 8].map((y) => bola(M.oro, [x, y, 2.4], [2.4, 2.4, 3]))),
  barra(M.metal, [-19, -11, 20], [-19, -11, 31], 1.1), barra(M.metal, [-19, -11, 31], [-13, -8, 31], 1.1), barra(M.metal, [-13, -8, 31], [-13, -8, 29], 1.1), ...[-22, -16].map((x) => bola(M.rojo, [x, -11, 24.5], 1.4)),
];

/** Aire sobre la bañera, por donde suben las pompas. */
const AIRE = 16;
const DIBUJOS = 24;
/** Hasta dónde se ven el regalo y el patito: de ahí para abajo, están bajo el agua. */
const AGUA = AIRE + 19;
/** La boca de la bañera, vista desde la cámara. */
const dentro = (x, y) => ((x - 26.5) / 20) ** 4 + ((y - AIRE - 14.5) / 6.5) ** 4 < 1;
/** Claros en la espuma, donde se ve el agua: uno deja sitio al patito. */
const claro = (x, y) => Math.hypot((x - 27.5) / 4, (y - AIRE - 17) / 2.6) < 1 || Math.hypot((x - 38) / 7.5, (y - AIRE - 15.5) / 4.2) < 1;

const DETRAS = espuma([6, AIRE + 8, 48, AIRE + 15], dentro, 30, 7);
/** La de delante rebosa un poco por el borde. */
const DELANTE = espuma([6, AIRE + 16, 48, AIRE + 22], (x, y) => (dentro(x, y) || (y > AIRE + 19 && Math.abs(x - 17) < 7)) && !claro(x, y), 30, 11);
/** Pompas que se escapan: [x, y, radio, lo que sube, momento en que nace]. */
const SUELTAS = [[33, AIRE + 10, 2.4, 20, 0.45], [19, AIRE + 9, 1.6, 15, 0.1], [43, AIRE + 13, 2, 23, 0.8], [27, AIRE + 10, 1.4, 21, 0.7]];

/** El mismo dibujo que luego se coge: al vaciarse, no cambia de aspecto. `[x, y]` es su esquina cuando queda en seco. */
const paquete = () => objetos().regalo_morado;
const EN_SECO = [15, AIRE + 8];
/** Lo que sube cuando flota. */
const FLOTA = 2;

/** Pega lo que flota, subido `alto` píxeles y sin lo que queda bajo el agua. */
const flotar = (c, pieza, dx, alto, agua = AGUA) => {
  for (let y = 0; y < pieza.h; y++) for (let x = 0; x < pieza.w; x++) {
    const o = (y * pieza.w + x) * 4;
    if (pieza.data[o + 3] && y - alto < agua) c.data.set(pieza.data.subarray(o, o + 4), ((y - alto) * c.w + x + dx) * 4);
  }
};

/** Reflejos que se mueven por el agua que se ve en los claros. */
const reflejos = (c, t) => {
  for (let y = AIRE + 8; y < AIRE + 22; y++) for (let x = 6; x < 48; x++) {
    if (dentro(x, y) && Math.sin(x * 0.8 + y * 1.9 + t * VUELTA) + Math.sin(x * 0.5 - y - t * VUELTA) > 1.1) c.px(x, y, '#c6ecf8');
  }
};

/** Llena de espuma, con el regalo morado y el patito meciéndose. */
const llena = () => {
  // Lo que flota va sin contorno: a su lado solo hay espuma.
  const [caja, pato] = [paquete(), pintar(new Lienzo(54, 42 + AIRE), patito(8, -1, 21), 27, 30 + AIRE)];
  pato.px(38, AIRE + 10, '#2a1638');
  const base = retrato(54, 42 + AIRE, [...cuba(), bloque(M.agua, [0, 0, 9], [43, 21, 9], 7)], 12);
  return animar(base, (c, n, a) => {
    const t = n / DIBUJOS;
    reflejos(c, t);
    pintarEspuma(c, DETRAS, t);
    flotar(c, caja, EN_SECO[0], FLOTA - EN_SECO[1] + Math.round(0.8 * Math.sin(a)));
    // El patito navega un poco, a otro compás
    flotar(c, pato, Math.round(1.3 * Math.sin(a + 2)), Math.round(0.8 * Math.sin(a * 2 + 1)));
    pintarEspuma(c, DELANTE, t);
    gotear(c, 14, AIRE + 3, AIRE + 11, (t + 0.3) % 1);
    pintarSueltas(c, SUELTAS, t);
  }, DIBUJOS);
};

/** Las pompas que quedan en el fondo. */
const restos = () => [[-17, -3, 2.4], [16, 5, 2.2], [3, 5, 1.8]].map(([x, y, r]) => bola(M.blanco, [x, y, 9.5], r, { tono: () => 0.12 }));

/** Sin agua: el patito, varado en el fondo, y unas pompas. */
const vacia = () => [...cuba(), ...patito(9, 0, 12), ...restos()];

/** Dibujos que tarda en vaciarse. */
const VACIADO = 32;
/** Color que no usa nadie, para saber qué píxeles son el hueco de la bañera. */
const HUECO = M.blanco.map(() => '#ff00ff');

/** De llena a vacía, una sola vez: baja el agua, la espuma gira hacia el desagüe y el patito se posa en el fondo. */
const vaciandose = () => {
  const [w, h, pie] = [54, 42 + AIRE, 30 + AIRE];
  const molde = pintar(new Lienzo(w, h), cuba(HUECO), w / 2, pie);
  const hueco = (x, y) => { const o = (y * w + x) * 4; return molde.data[o] === 255 && molde.data[o + 1] === 0; };
  const caja = paquete();
  return Array.from({ length: VACIADO }, (_, n) => {
    const t = n / (VACIADO - 1);
    // Cuánta agua queda: arranca y acaba despacio
    const k = Math.min(1, Math.max(0, (t - 0.04) / 0.76));
    const baja = k * k * (3 - 2 * k);
    const alto = 9 * (1 - baja);
    const c = retrato(w, h, baja === 1 ? vacia() : [...cuba(), ...restos(), ...(alto > 0.4 ? [bloque(M.agua, [0, 0, 9], [43, 21, alto], Math.min(7, alto / 2))] : [])], 12);
    const pato = pintar(new Lienzo(w, h), llevar(girar(patito(0, 0, 0), -360 * baja), [8 + baja + 1.5 * Math.sin(baja * Math.PI * 2), Math.sin(baja * Math.PI) * 2 - 1 + baja, 21 - 9 * baja]), w / 2, pie);
    desague(c, {
      t, baja, hueco, detras: DETRAS, delante: DELANTE, borde: AIRE + 19, cae: Math.round(6.6 * baja), centro: [11, AIRE + 12],
      flota: () => {
        flotar(c, caja, EN_SECO[0], Math.round(FLOTA * (1 - baja)) - EN_SECO[1], AGUA + 7 * baja);
        // En el fondo ya va con la bañera
        if (baja < 1) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const o = (y * w + x) * 4;
          if (pato.data[o + 3] && (hueco(x, y) || y < AIRE + 12)) c.data.set(pato.data.subarray(o, o + 4), o);
        }
      },
    });
    return c;
  });
};

const lavabo = () => [
  torno(M.blanco, [0, -1, 0], 13, (t) => 4.4 - 2.4 * Math.sin(t * Math.PI) ** 0.7 + t, loza),
  vaciar(bloque(M.blanco, [0, 0, 11], [20, 13, 7], 3.4, loza), torno(M.agua, [0, 1, 14], 12, (t) => 3 + 5 * t, {}, 0.66), M.blanco), torno(M.agua, [0, 1, 12], 4, 5, {}, 0.6),
  barra(M.metal, [0, -5, 16], [0, -5, 19], 1), barra(M.metal, [0, -5, 19], [0, -1, 18.5], 1), ...[-4.4, 4.4].map((x) => bola(M.metal, [x, -5, 17], 1.4)),
];

const vater = () => [
  bloque(M.blanco, [0, -8, 14], [17, 6.4, 16], 1.8, loza), bloque(M.blanco, [0, -8, 29], [18.4, 7.6, 2.6], 1), bola(M.oro, [4.6, -7.4, 32], [1.6, 1.6, 0.9]),
  torno(M.blanco, [0, 0.5, 0], 13, (t) => 5.4 - 1.6 * Math.sin(t * Math.PI) + 1.6 * t, loza),
  vaciar(torno(M.blanco, [0, 2, 10], 6, (t) => 6 + 2.6 * Math.sqrt(t), loza, 1.05), torno(M.agua, [0, 2.4, 13], 9, 5.4, {}, 1.05), M.blanco), torno(M.agua, [0, 2.4, 11], 2.6, 5.4),
  // Tapa levantada
  { m: M.blanco, d: (x, y, z) => Math.max(Math.hypot(x / 8, (z - 22) / 8.6) * 8 - 8, Math.abs(y + 3.6 + (z - 16) * 0.1) - 0.9) * 0.7, tono: () => 0.08 },
];

export const bano = () => ({
  banera: llena(),
  banera_vacia: Object.assign(retrato(54, 44, vacia(), 12), { cambio: vaciandose() }),
  lavabo: retrato(24, 34, lavabo(), 7),
  vater: retrato(24, 44, vater(), 10),
});
