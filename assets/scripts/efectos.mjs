/** Objetos del inventario y efectos. */
import { Lienzo } from './lienzo.mjs';
import { marcas } from './marca.mjs';
import { pelusa, rodando } from './personajes/peluson.mjs';
import { P } from './paleta.mjs';
import { M, cojin, dibujo, esfera } from './volumen.mjs';

/** Paquete con lazo: tapa clara, frente medio y lado derecho oscuro. */
export const regalo = (papel, lazo) => dibujo(16, 16, (c) => {
  c.rect(2, 7, 12, 8, papel[3]).rect(11, 7, 3, 8, papel[2]).rect(2, 13, 12, 2, papel[1]);
  c.rect(1, 4, 14, 4, papel[4]).rect(1, 4, 13, 1, papel[5]).rect(12, 5, 3, 3, papel[3]).rect(2, 8, 12, 1, papel[1]);
  c.rect(6, 4, 3, 11, lazo[3]).rect(6, 4, 1, 11, lazo[5]).rect(8, 8, 1, 7, lazo[2]);
  esfera(c, 4.8, 2.6, 2.3, 1.7, lazo); esfera(c, 10.2, 2.6, 2.3, 1.7, lazo);
  c.rect(7, 2, 2, 2, lazo[1]);
});

/** Lo comparten el objeto y el sombrero del muñeco de nieve. */
export const regaloDorado = () => regalo(M.oro, M.verde);

/** La pelota de Siro, amarilla con una franja roja. */
export const pelota = (c, cx, cy, r) => {
  esfera(c, cx, cy, r, r, M.oro);
  const w = Math.floor(r - 0.6);
  return c.rect(cx - w, cy, w * 2 + 1, 1, M.rojo[4]).rect(cx - w, cy + 1, w * 2 + 1, 1, M.rojo[2]);
};

export const objetos = () => ({
  regalo_rojo: regalo(M.rojo, M.oro),
  regalo_azul: regalo(M.azul, M.blanco),
  regalo_dorado: regaloDorado(),
  regalo_morado: regalo(M.morado, M.oro),
  /** El del Pelusón: papel de estraza, lazo verde y etiqueta. */
  paquete: dibujo(16, 16, (c) => {
    c.rect(2, 8, 11, 6, M.carton[3]).rect(11, 8, 2, 6, M.carton[2]).rect(2, 13, 11, 1, M.carton[1]).rect(2, 6, 11, 2, M.carton[4]).rect(2, 6, 10, 1, M.carton[5]);
    c.rect(6, 6, 2, 8, M.verde[3]).rect(6, 6, 1, 8, M.verde[5]).rect(2, 10, 11, 1, M.verde[3]);
    esfera(c, 5, 4.6, 2, 1.4, M.verde); esfera(c, 9, 4.6, 2, 1.4, M.verde); c.rect(6, 5, 2, 1, M.verde[1]);
    c.rect(11, 9, 4, 3, M.crema[5]).rect(12, 10, 2, 1, M.verde[2]);
  }),
  pelusa: pelusa(),
  baston: dibujo(16, 16, (c) => {
    for (let i = 0; i <= 11; i++) c.rect(9 - Math.round(i * 0.45), 4 + i, 2, 1, M.madera[4]).px(10 - Math.round(i * 0.45), 4 + i, M.madera[2]);
    c.rect(4, 14, 2, 1, M.carbon[2]);
    for (const [x, y] of [[9, 3], [10, 2], [11, 1], [12, 1], [13, 2], [14, 3], [14, 4]]) c.rect(x, y, 2 - (x > 13), 1, M.madera[x > 12 ? 3 : 5]).px(x, y + 1, M.madera[2]);
    c.rect(8, 6, 3, 1, M.oro[4]);
  }),
  zanahoria: dibujo(16, 16, (c) => {
    for (let i = 0; i <= 10; i++) { const r = 2.7 - i * 0.2; esfera(c, 10 - i * 0.75, 5.5 + i * 0.75, r, r, M.naranja, 0.15); }
    c.rect(7, 8, 2, 1, M.naranja[1]).rect(5, 11, 2, 1, M.naranja[1]).rect(9, 5, 2, 1, M.naranja[1]);
    for (const [x, y] of [[11, 3], [12, 2], [13, 1], [12, 4], [13, 4], [14, 3], [11, 1], [11, 2]]) c.px(x, y, M.hoja[4]).px(x, y + 1, M.hoja[2]);
  }),
  bufanda: dibujo(16, 16, (c) => {
    cojin(c, 1, 3, 13, 5, 2, M.rojo, 2); cojin(c, 2, 6, 11, 4, 2, M.rojo, 2); cojin(c, 9, 7, 5, 7, 1, M.rojo, 2);
    for (const x of [4, 7]) c.rect(x, 4, 1, 5, M.blanco[4]);
    c.rect(9, 11, 5, 1, M.blanco[4]); for (const x of [9, 11, 13]) c.rect(x, 14, 1, 1, M.rojo[4]);
  }),
  pelota: dibujo(16, 16, (c) => pelota(c, 7, 8, 5.2)),
  galleta: dibujo(16, 16, (c) => {
    esfera(c, 4.5, 12, 2, 2.6, M.pino); esfera(c, 10.5, 12, 2, 2.6, M.pino); esfera(c, 3.5, 8, 2.6, 1.7, M.pino); esfera(c, 11.5, 8, 2.6, 1.7, M.pino);
    esfera(c, 7.5, 9, 3.6, 3.6, M.pino, 0.1); esfera(c, 7.5, 4.5, 3.5, 3.5, M.pino, 0.12);
    c.px(6, 4, P.linea).px(9, 4, P.linea).rect(7, 6, 2, 1, P.blanco).px(2, 8, P.blanco).px(13, 8, P.blanco).px(7, 8, P.rojo).px(7, 10, P.verdeC).rect(4, 13, 2, 1, P.blanco).rect(10, 13, 2, 1, P.blanco);
  }),
});

const plano = (w, h, pinta, linea = true) => { const c = new Lienzo(w, h); pinta(c); return linea ? c.outline(P.linea) : c; };

/** Cruz fina: centro blanco, puntas que se deshacen y un borde tostado, que es lo que la separa de la nieve. */
function chispa(brazo) {
  const c = new Lienzo(13, 13);
  const cruz = Array.from({ length: brazo * 2 + 1 }, (_, i) => i - brazo).flatMap((i) => [[i, 0], [0, i]]);
  for (const [i, j] of cruz) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.px(6 + i + a, 6 + j + b, '#b05c1e', 95);
  if (brazo > 2) for (const i of [-1, 1]) for (const j of [-1, 1]) c.px(6 + i, 6 + j, '#ffe9a8');
  for (const [i, j] of cruz) { const lejos = Math.max(Math.abs(i), Math.abs(j)) / (brazo || 1); c.px(6 + i, 6 + j, lejos < 0.4 ? '#ffffff' : lejos < 0.8 ? '#fff0b8' : '#ffd678', lejos < 0.8 ? 255 : 215); }
  return c;
}

export const efectos = () => ({
  sombra: (() => {
    const c = new Lienzo(20, 8);
    c.ellipse(9.5, 3.5, 9.5, 3.5, P.linea);
    for (let i = 3; i < c.data.length; i += 4) if (c.data[i]) c.data[i] = 80;
    return c;
  })(),
  /** La de los personajes. Más oscura donde se pisa: así se ven apoyados. Sin pasarse, o se come los zapatos. */
  sombra_pies: (() => {
    const c = new Lienzo(22, 9);
    c.ellipse(10.5, 4, 10.5, 4, P.linea);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.alpha(x, y)) c.px(x, y, P.linea, ((x - 10.5) / 7.5) ** 2 + ((y - 4) / 2.6) ** 2 <= 1 ? 115 : 70);
    return c;
  })(),
  /** Luz del fuego en el suelo, en tres anillos. */
  resplandor: (() => {
    const c = new Lienzo(80, 68);
    for (let y = 0; y < 68; y++) for (let x = 0; x < 80; x++) {
      const d = Math.hypot((x - 39.5) / 40, (y - 33.5) / 34) + ((x + y) % 2) * 0.04;
      if (d < 1) c.px(x, y, '#ffa040', d < 0.4 ? 48 : d < 0.7 ? 28 : 12);
    }
    return c;
  })(),
  /** Copos de tres tamaños. La sombra azul los separa de la nieve del suelo. */
  ...Object.fromEntries([['ww.', 'wws', '.ss'], ['.ww..', 'wwww.', 'wwwws', '.wwss', '..ss.'], ['.www..', 'wwwww.', 'wwwwws', 'wwwwws', '.wwwss', '..sss.']].map((filas, i) => [`copo_${i + 1}`,
    new Lienzo(filas[0].length, filas.length).sprite(0, 0, filas, { w: '#ffffff', s: '#7d95c6' })])),
  ...Object.fromEntries([[1, 6, 5], [2, 9, 7]].map(([n, w, h]) => [`vaho_${n}`, (() => {
    const c = new Lienzo(w, h);
    c.ellipse((w - 1) / 2, (h - 1) / 2, w / 2 - 0.4, h / 2 - 0.4, '#ffffff');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c.alpha(x, y)) c.px(x, y, x / w + y / h > 1.15 ? '#7f93c0' : '#ffffff', n === 1 ? 235 : 190);
    return c;
  })()])),
  /** Lo que levantan los pies: nace junto, se abre y se deshace. */
  ...Object.fromEntries([['polvo', { w: '#f3e6cf', m: '#d9c3a5', s: '#a5866f' }], ['nieve', { w: '#ffffff', m: '#cfdcf5', s: '#6f88bd' }]].flatMap(([nombre, color]) => [
    ['..www..', '.wwwwm.', 'wwwmmms', 'smmmmss', '.sssss.'],
    ['...www....', '.wwwwwmww.', 'wwwmmwwwms', 'wwmmmmmmms', 'smmmssmmss', '.ssss.sss.'],
    ['..ww...w..', '.wwms.wwm.', '.smss.smms', 'ww...w.ss.', 'smsswms.ws', '.ss.sss.s.'],
  ].map((filas, i) => [`${nombre}_${i + 1}`, new Lienzo(filas[0].length, filas.length).sprite(0, 0, filas, color)]))),
  /** Virutas de hielo que saltan al patinar: pocas y pequeñas, con su sombra para que se vean sobre el hielo. */
  ...Object.fromEntries([
    ['.w.w.', 'wwsw.', '.sws.'],
    ['.w...w.', '...w...', 'w.ws.w.', 's.s..s.'],
    ['w.....w', '.......', '...w...', 'w.....s'],
  ].map((filas, i) => [`hielo_${i + 1}`, new Lienzo(filas[0].length, filas.length).sprite(0, 0, filas, { w: '#ffffff', s: '#4f8fc0' })])),
  /** Petirrojo, mirando a la derecha: quieto, picoteando, y con las alas arriba y abajo. */
  ...Object.fromEntries([
    ['....bbbb...', '...bbbkb...', '...bbrrrpp.', '.bbbbrrrr..', 'bbdbbrrrr..', 'bddddbwww..', '.dddbwww...', 'dd...l.l...'],
    ['...........', '...........', '....bbbb...', '.bbbbbkbb..', 'bbdbbbrrrp.', 'bddddbrrrpp', '.dddbwwrr..', 'dd...l.l...'],
    ['..dd.......', '..ddd......', '..dddb.....', '...ddbbbbb.', '...ddbbbkb.', '.bbbbbbrrpp', 'dbbbbbrrrr.', 'd..bwwwrr..', '....www....'],
    ['...........', '......bbbb.', '.bbbbbbbkb.', 'dbbbdbbrrpp', 'd.bddbrrrr.', '..ddwwwrr..', '..ddww.....', '..dd.......', '..d........'],
  ].map((filas, i) => [`pajaro_${i + 1}`, plano(filas[0].length + 2, filas.length + 2, (c) => c.sprite(1, 1, filas, { b: M.madera[4], d: M.madera[2], r: '#f0642c', w: '#fbeedd', k: '#1c1420', p: '#e8b23a', l: '#8a5a34' }))])),
  /** Alguien hecho una bola: quieto, y las posturas de una vuelta rodando. */
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((n) => [`bola_${n + 1}`, rodando(n, 6)])),
  ...marcas(),
  globo: plano(13, 13, (c) => c.round(1, 1, 11, 8, P.blanco).rect(5, 9, 3, 1, P.blanco).px(6, 10, P.blanco).rect(3, 4, 2, 2, P.rojo).rect(6, 4, 1, 2, P.rojo).rect(8, 4, 2, 2, P.rojo)),
  /** Estrella que señala lo que se puede tocar, en tres tamaños. */
  ...Object.fromEntries([3, 6, 8].map((r, i) => [`destello_${i + 1}`, plano(r * 2 + 3, r * 2 + 3, (c) => {
    const m = r + 1;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(Math.abs(x) / r) + Math.sqrt(Math.abs(y) / r);
      if (d <= 1.25 && Math.max(Math.abs(x), Math.abs(y)) <= r) c.px(m + x, m + y, d < 0.8 ? P.blanco : x + y < 0 ? '#ffe9a8' : P.oro);
    }
  })])),
  /** Chispa que señala lo que se coge o tiene algo nuevo, de un punto a su mayor tamaño. */
  ...Object.fromEntries([0, 1, 2, 3, 5].map((brazo, i) => [`chispa_${i + 1}`, chispa(brazo)])),
});
