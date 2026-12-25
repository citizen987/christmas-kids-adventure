/** Muebles y decoración de la casa. Cada dibujo se apoya por el centro de su borde inferior. */
import { azar } from './lienzo.mjs';
import { M, cajon, cilindro, cojin, dibujo, esfera, frente, mueble, tapa, tono } from './volumen.mjs';

const LIBROS = [M.rojo, M.azul, M.oro, M.verde, M.morado, M.naranja];
const libro = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[3]).rect(x, y, 1, h, m[5]).rect(x + w - 1, y, 1, h, m[1]);
/** Hueco oscuro de una estantería, con sombra arriba y a la izquierda. */
const hueco = (c, x, y, w, h, m) => c.rect(x, y, w, h, m[1]).rect(x, y, w, 2, m[0]).rect(x, y, 1, h, m[0]).rect(x, y + h, w, 1, m[5]);

export const fuego = (c, x, y, k = 1) => {
  esfera(c, x, y, 7 * k, 6 * k, M.rojo, 0.2);
  c.ellipse(x, y + 1, 5 * k, 5 * k, '#f0803a').ellipse(x, y + 2, 3 * k, 4 * k, '#ffc84a').ellipse(x, y + 3, 1.5 * k, 2 * k, '#fff3c4');
  for (const [dx, h, col] of [[-4, 5, '#c43a40'], [-2, 8, '#f0803a'], [1, 6, '#ffc84a'], [3, 8, '#f0803a'], [5, 4, '#c43a40']]) c.rect(x + dx * k, y - 5 * k - h * 0.5, 1, h, col);
};

const cama = (manta, dibujito, almohadas = 2) => dibujo(52, 58, (c) => {
  // Cabecero, colchón que cae hasta el suelo y pies
  cojin(c, 1, 1, 50, 22, 8, M.madera, 3).rect(6, 7, 40, 1, M.madera[1]).rect(6, 8, 40, 1, M.madera[5]);
  cojin(c, 2, 12, 48, 44, 5, M.blanco, 4);
  const w = 44 / almohadas;
  for (let i = 0; i < almohadas; i++) { c.suave(5 + i * w, 16, w - 1, 11, 4, M.blanco[2]); cojin(c, 4 + i * w, 13, w - 1, 11, 4, M.blanco, 4, 0.22); }
  cojin(c, 1, 27, 50, 26, 5, manta, 5);
  for (let x = 2; x < 50; x++) { const o = Math.round(Math.sin(x / 4)); c.rect(x, 26 + o, 1, 4, M.blanco[x % 9 < 2 ? 3 : 5]).px(x, 30 + o, manta[1]); }
  for (let y = 34; y < 45; y += 5) for (let x = 7 + (y % 2) * 4; x < 46; x += 8) c.rect(x, y, 2, 2, dibujito);
  // Pliegues y caída de la manta por delante
  for (const x of [14, 27, 39]) for (let y = 36; y < 53; y++) if ((y + x) % 3) c.px(x + Math.round((y - 36) / 7), y, manta[2]);
  c.rect(2, 47, 48, 1, manta[5]);
  for (let y = 48; y < 54; y++) for (let x = 2; x < 50; x++) c.px(x, y, tono(manta, 0.42 - (x % 9 < 2 ? 0.2 : 0) - (y - 48) * 0.03, x, y));
  cilindro(c, 2, 53, 4, 4, M.oscura); cilindro(c, 46, 53, 4, 4, M.oscura);
});

const alfombra = (w, h, m, cenefa, claro) => dibujo(w, h, (c) => {
  for (let y = 2; y < h - 2; y += 2) c.rect(0, y, w, 1, M.crema[y % 4 ? 4 : 3]);
  c.suave(2, 0, w - 4, h, 3, cenefa[1]).suave(2, 0, w - 4, h - 1, 3, cenefa[2]).suave(4, 2, w - 8, h - 5, 2, claro[2]).suave(5, 3, w - 10, h - 7, 2, m[3]);
  for (let y = 4; y < h - 5; y++) for (let x = 6; x < w - 6; x++) if ((x + y) % 4 === 0 && (x * 3 + y) % 5 < 2) c.px(x, y, m[2]);
  for (let x = 8; x < w - 8; x += 6) c.rect(x, 5, 3, 1, claro[4]).rect(x, h - 8, 3, 1, claro[3]);
  const [cx, cy] = [w / 2 - 0.5, h / 2 - 1];
  c.ellipse(cx, cy, w * 0.23, h * 0.27, claro[2]).ellipse(cx, cy, w * 0.21, h * 0.23, cenefa[2]).ellipse(cx, cy, w * 0.12, h * 0.13, claro[3]).ellipse(cx, cy, w * 0.07, h * 0.07, m[3]);
}, false);

const sillon = (m) => dibujo(34, 36, (c) => {
  cojin(c, 3, 1, 28, 24, 8, m, 5);
  c.rect(9, 17, 16, 1, m[0]);
  cojin(c, 7, 17, 20, 11, 4, m, 4, 0.2);
  frente(c, 6, 27, 22, 7, m);
  cojin(c, 1, 12, 8, 22, 4, m, 3); cojin(c, 25, 12, 8, 22, 4, m, 3, 0.02);
  for (const x of [11, 17, 23]) c.px(x, 9, m[1]).px(x, 8, m[5]);
  c.rect(3, 34, 3, 1, M.oscura[1]).rect(28, 34, 3, 1, M.oscura[1]);
});

const silla = (c, x, y) => { cojin(c, x, y, 15, 19, 5, M.madera, 3); c.suave(x + 3, y + 3, 9, 12, 3, M.cuero[1]); cojin(c, x + 3, y + 4, 9, 11, 3, M.cuero, 3, 0.15); };
const sillaEspaldas = (c, x, y) => {
  cilindro(c, x + 1, y + 16, 2, 7, M.oscura); cilindro(c, x + 12, y + 16, 2, 7, M.oscura);
  cojin(c, x, y, 15, 18, 4, M.madera, 3);
  for (const i of [4, 7, 10]) c.rect(x + i, y + 4, 1, 10, M.madera[1]).rect(x + i + 1, y + 4, 1, 10, M.madera[5]);
};
const plato = (c, x, y) => c.ellipse(x + 1, y + 1.5, 6, 4, M.blanco[2]).ellipse(x, y, 6, 4, M.verde[3]).ellipse(x, y, 5, 3.2, M.blanco[5]).ellipse(x, y, 3.2, 1.9, M.blanco[2]).ellipse(x, y + 0.4, 2.8, 1.4, M.blanco[4]);

/** Encimera de cocina: piedra arriba, puertas abajo. */
const encimera = (pinta) => dibujo(16, 34, (c) => {
  frente(c, 0, 16, 16, 17, M.verde);
  for (let j = 7; j < 16; j++) for (let x = 0; x < 16; x++) c.px(x, j, M.crema[j === 15 ? 5 : (x * 5 + j * 3) % 11 === 0 ? 3 : 4]);
  c.rect(0, 16, 16, 1, M.verde[0]).rect(0, 31, 16, 2, M.carbon[2]);
  pinta(c);
}, false);
const armarios = (c) => { cajon(c, 1, 18, 7, 12, M.verde, 4); cajon(c, 8, 18, 7, 12, M.verde, 1); };

const maceta = (c, x, y, w, h) => {
  cilindro(c, x + 1, y + 3, w - 2, h - 3, M.naranja); cilindro(c, x, y, w, 4, M.naranja);
  c.rect(x, y + 4, w, 1, M.naranja[0]).ellipse(x + w / 2 - 0.5, y + 1, w / 2 - 1.5, 1.2, M.oscura[1]);
};

const puerta = (izquierda) => dibujo(18, 44, (c) => {
  const x = izquierda ? 1 : 3;
  cilindro(c, x, 1, 14, 41, M.madera);
  cajon(c, x + 2, 4, 10, 15, M.madera, null); cajon(c, x + 2, 22, 10, 17, M.madera, null);
  c.rect(izquierda ? 15 : 1, 2, 2, 40, M.madera[izquierda ? 1 : 5]);
  esfera(c, izquierda ? 13 : 5, 21, 1.6, 1.6, M.oro);
});

/** Dibujos de los carteles: dicen a dónde lleva cada puerta sin tener que leer. */
const CARTELES = {
  ninos: ['.m.....m.', 'mmmmmmmmm', '.mlmmmlm.', '.mmcccmm.', '.mmclcmm.', '..mmmmm..'],
  padres: ['.rr...rr.', 'rwrr.rrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  abuelos: ['.........', '.lll.lll.', 'l.a.l.a.l', 'laaalaaal', 'l.a.l.a.l', '.lll.lll.'],
  tios: ['...lll...', '...l.l...', 'nnnnnnnnn', 'nonnnnnon', 'nonnnnnon', 'nnnnnnnnn'],
  bano: ['.oo......', 'olo......', 'ooo....o.', '.ooooooo.', '.ooooooo.', 'bbbbbbbbb', '.b.b.b.b.'],
  juegos: ['..lllll..', '.lwwwlll.', '.lwlwlll.', '.lwwwlll.', '.lwlwlll.', '.lwwwlll.', '..lllll..'],
  recibidor: ['....b....', '.b..b..b.', '..b.b.b..', 'bbbbbbbbb', '..b.b.b..', '.b..b..b.', '....b....'],
  cocina: ['....l....', '.ggggggg.', '.........', 'lgggggggl', '.gwggggg.', '.ggggggg.', '..ggggg..'],
  casa: ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooooo..', '.ooo.ooo.', '.o.....o.'],
  cabana: ['....r....', '...rr....', '..rrnr...', '..rnnrr..', '.rrnonrr.', '.rnooonr.', '..rooor..'],
};
const TINTAS = { m: M.pino[2], l: '#2c1a30', c: M.crema[5], r: M.rojo[3], w: '#ffffff', a: M.agua[4], n: M.naranja[3], o: M.oro[3], b: M.azul[3], g: M.metal[2] };
/**
 * Marco de puerta: dos jambas y un dintel del que cuelga el cartel. Se dibuja aparte del muro
 * para que el personaje pase por debajo. `hueco` es el ancho del paso.
 */
const portal = (id, hueco, nieve = false) => dibujo(hueco + 10, 41, (c) => {
  const w = hueco + 10;
  const m = nieve ? M.madera : M.clara;
  for (const x of [1, w - 7]) { cilindro(c, x, 7, 6, 33, m); c.rect(x + 2, 17, 2, 18, m[2]).rect(x + 4, 17, 1, 18, m[5]); mueble(c, x - (x > 1 ? 1 : 0), 34, 7, 1, 6, m); }
  // Remate visto desde arriba, frente del dintel y sombra debajo
  c.rect(0, 1, w, 7, m[4]).rect(0, 1, w, 1, m[5]).rect(0, 7, w, 1, m[5]).rect(0, 8, w, 6, m[3]).rect(0, 12, w, 1, m[4]).rect(0, 13, w, 1, m[1]).rect(6, 14, w - 12, 2, m[0]);
  if (nieve) cojin(c, 0, 0, w, 8, 4, M.nieve, 3, 0.15);
  const x = Math.round(w / 2) - 8;
  c.suave(x, 2, 16, 14, 3, M.oscura[0]).suave(x, 1, 16, 14, 3, M.madera[2]).suave(x + 1, 2, 14, 12, 2, M.crema[4]).rect(x + 2, 2, 12, 1, '#ffffff');
  const filas = CARTELES[id];
  c.sprite(x + 4, 2 + Math.round((12 - filas.length) / 2), filas, TINTAS);
});

const marco = (w, h, pinta) => dibujo(w, h, (c) => {
  c.rect(1, 1, w - 2, h - 2, M.oro[3]).rect(1, 1, w - 2, 1, M.oro[5]).rect(1, 1, 1, h - 2, M.oro[4]).rect(1, h - 2, w - 2, 1, M.oro[1]).rect(w - 2, 1, 1, h - 2, M.oro[1]);
  c.rect(3, 3, w - 6, h - 6, M.agua[4]);
  pinta(c);
  c.rect(3, 3, w - 6, 1, M.oro[0]).rect(3, 3, 1, h - 6, M.oro[0]);
});

export function muebles() {
  const r = azar(11);
  const lomos = (c, x, y, w, h) => { for (let i = x; i < x + w - 2; i += 3) { const a = h - Math.floor(r() * 4); if (r() > 0.1) libro(c, i, y + h - a, 3, a, LIBROS[Math.floor(r() * 6)]); } };
  return {
    // — Suelo —
    alfombra_grande: alfombra(112, 66, M.cuero, M.cuero, M.mostaza),
    alfombra_comedor: alfombra(132, 84, M.verde, M.verde, M.mostaza),
    alfombra_oro: alfombra(72, 38, M.mostaza, M.naranja, M.crema),
    alfombra_persa: alfombra(56, 32, M.cuero, M.cuero, M.mostaza),
    alfombra_juegos: dibujo(64, 38, (c) => {
      c.suave(0, 0, 64, 38, 5, '#256a68').suave(1, 1, 62, 35, 5, '#4aa79a').suave(1, 1, 62, 1, 0, '#7fd0b8');
      for (let t = 0; t < 6.3; t += 0.01) c.ellipse(31 + Math.cos(t) * 23, 18 + Math.sin(t) * 11, 3, 3, '#e6d9a8');
      for (let t = 0; t < 6.3; t += 0.25) c.px(31 + Math.cos(t) * 23, 18 + Math.sin(t) * 11, '#a08e6c');
      mueble(c, 26, 13, 10, 4, 7, M.rojo); c.rect(30, 20, 3, 4, M.oro[4]); esfera(c, 41, 18, 3, 3, M.hoja, 0.2); esfera(c, 20, 19, 3, 3, M.hoja, 0.2);
      cojin(c, 50, 14, 8, 5, 2, M.azul, 2); cojin(c, 12, 7, 8, 5, 2, M.oro, 2);
    }, false),
    alfombrilla: dibujo(32, 20, (c) => c.ellipse(15.5, 10.5, 15, 9, M.azul[2]).ellipse(15.5, 9.5, 15, 9, M.azul[4]).ellipse(15.5, 9.5, 12, 7, M.agua[5]).ellipse(15.5, 9.5, 6, 3.4, M.azul[4]), false),
    pelota: dibujo(12, 12, (c) => esfera(c, 5.5, 5.5, 4.6, 4.6, M.oro).rect(2, 5, 8, 1, M.rojo[4]).rect(3, 6, 7, 1, M.rojo[2])),

    // — Paredes —
    cuadro: marco(18, 16, (c) => c.rect(3, 9, 12, 4, M.nieve[5]).ellipse(8, 9, 4, 2, M.nieve[4]).rect(8, 5, 2, 5, M.hoja[2]).rect(7, 7, 4, 3, M.hoja[3])),
    cuadro_perro: marco(16, 18, (c) => { c.rect(3, 3, 10, 12, M.morado[3]); esfera(c, 7.5, 10, 4, 4, M.pino); c.rect(4, 5, 2, 4, M.pino[2]).rect(10, 5, 2, 4, M.pino[2]).px(6, 9, '#21112b').px(9, 9, '#21112b').rect(7, 11, 2, 1, '#21112b'); }),
    espejo: dibujo(18, 18, (c) => { c.ellipse(8.5, 8.5, 7.5, 7.5, M.oro[3]).ellipse(8, 8, 7, 7, M.oro[4]).ellipse(8.5, 8.5, 5.5, 5.5, M.agua[3]).ellipse(9, 9.5, 5, 4.5, M.agua[4]); for (let i = 0; i < 6; i++) c.px(5 + i, 11 - i, '#ffffff').px(7 + i, 12 - i, '#ffffff'); }),
    diana: dibujo(20, 20, (c) => { esfera(c, 9.5, 9.5, 8.8, 8.8, M.oscura); c.ellipse(9.5, 9.5, 7, 7, M.crema[4]).ellipse(9.5, 9.5, 5, 5, M.verde[3]).ellipse(9.5, 9.5, 3, 3, M.crema[4]).ellipse(9.5, 9.5, 1.3, 1.3, M.rojo[3]).rect(11, 6, 5, 1, M.oro[4]).px(16, 5, M.rojo[4]).px(16, 7, M.rojo[4]); }),
    calcetines: dibujo(50, 22, (c) => {
      for (let x = 0; x < 50; x++) { const y = 2 + Math.round(Math.sin((x / 49) * Math.PI) * 3); esfera(c, x, y, 1.6, 1.6, M.hoja, (x % 3) * 0.12); if (x % 6 === 3) c.px(x, y + 1, M.oro[5]).px(x + 1, y + 1, M.rojo[4]); }
      for (const [x, m] of [[6, M.rojo], [21, M.verde], [36, M.rojo]]) { cojin(c, x, 9, 6, 9, 2, m, 2); cojin(c, x, 14, 10, 6, 3, m, 2); cojin(c, x - 1, 6, 8, 4, 1, M.blanco, 2, 0.2); }
    }, false),
    banderines: dibujo(54, 18, (c) => LIBROS.forEach((m, i) => {
      const x = 2 + i * 9; const y = 2 + Math.round(Math.sin(((x + 3) / 54) * Math.PI) * 4);
      c.rect(x, y, 9, 1, M.crema[2]);
      for (let j = 0; j < 8; j++) for (let k = Math.floor(j / 2); k < 7 - Math.floor(j / 2); k++) c.px(x + k, y + 1 + j, m[k < 3 ? 4 : k > 4 ? 2 : 3]);
    }), false),
    aplique: dibujo(18, 26, (c) => {
      cilindro(c, 7, 13, 4, 9, M.oro); c.rect(5, 21, 8, 2, M.oro[2]); cilindro(c, 5, 12, 8, 2, M.oro);
      c.ellipse(8.5, 7, 4, 6, '#ffb84a').ellipse(8.5, 8, 3, 4.5, '#ffe08a').ellipse(8.5, 9, 1.5, 3, '#fffbe6');
    }, false),
    ventana_cortina: dibujo(48, 32, (c) => {
      mueble(c, 9, 24, 30, 3, 3, M.pino);
      c.rect(10, 3, 28, 22, M.oscura[2]).rect(12, 5, 24, 18, '#86b9e2').rect(12, 5, 24, 9, '#b7ddf4').rect(12, 5, 24, 2, '#5b82b4').rect(12, 5, 2, 18, '#6a94c6');
      cojin(c, 13, 18, 22, 5, 2, M.nieve, 2, 0.2);
      c.rect(23, 5, 2, 18, M.pino[3]).rect(23, 5, 1, 18, M.pino[5]).rect(12, 13, 24, 2, M.pino[2]).rect(12, 13, 24, 1, M.pino[5]);
      for (const x0 of [2, 35]) for (let x = 0; x < 11; x++) for (let y = 3; y < 28 + (x % 4 === 1 ? 1 : 0); y++) c.px(x0 + x, y, tono(M.naranja, 0.62 + 0.3 * Math.cos((x / 11) * Math.PI * 5) - 0.12 * (y < 6), x, y, 0));
      cilindro(c, 0, 1, 48, 1, M.oro); c.rect(0, 1, 48, 1, M.oro[5]).rect(0, 2, 48, 1, M.oro[1]);
    }, false),
    ventana: dibujo(24, 20, (c) => { mueble(c, 1, 14, 22, 2, 3, M.pino); c.rect(2, 1, 20, 14, M.crema[2]).rect(4, 3, 16, 11, '#a9d6f0').rect(4, 3, 16, 2, '#5b82b4').rect(4, 3, 1, 11, '#6a94c6').rect(11, 3, 2, 11, M.crema[4]).rect(2, 1, 20, 1, M.crema[5]); cojin(c, 5, 11, 14, 3, 1, M.nieve, 1, 0.2); }, false),
    ventana_luz: dibujo(32, 26, (c) => {
      c.rect(2, 1, 28, 19, M.oscura[1]).rect(2, 1, 28, 1, M.oscura[4]).rect(4, 3, 24, 15, '#ffc65a').rect(6, 5, 20, 9, '#ffe39a').rect(4, 3, 24, 1, '#c98434').rect(4, 3, 1, 15, '#c98434');
      c.rect(15, 3, 2, 15, M.oscura[2]).rect(15, 3, 1, 15, M.oscura[4]).rect(4, 10, 24, 1, M.oscura[4]).rect(4, 11, 24, 1, M.oscura[1]);
      c.rect(1, 23, 30, 2, M.oscura[0]); cojin(c, 0, 18, 32, 6, 3, M.nieve, 2, 0.15);
    }, false),
    estante: dibujo(36, 24, (c) => { lomos(c, 4, 4, 21, 12); esfera(c, 29, 12, 3.5, 4, M.azul); mueble(c, 1, 16, 34, 3, 3, M.madera); }, false),
    tacos: dibujo(22, 28, (c) => { for (const y of [4, 21]) mueble(c, 1, y, 20, 2, 3, M.oscura); for (const x of [5, 10, 15]) { cilindro(c, x, 0, 2, 14, M.crema); cilindro(c, x, 13, 2, 13, M.madera); } }, false),
    campana: dibujo(24, 26, (c) => { cilindro(c, 7, 0, 10, 16, M.metal); for (let j = 0; j < 7; j++) cilindro(c, 5 - Math.floor(j / 2), 14 + j, 14 + Math.floor(j / 2) * 2, 1, M.metal); c.rect(1, 21, 22, 3, M.metal[3]).rect(1, 21, 22, 1, M.metal[5]).rect(1, 24, 22, 1, M.metal[0]); }, false),
    corona: dibujo(20, 22, (c) => {
      for (let t = 0; t < 6.3; t += 0.35) esfera(c, 9.5 + Math.cos(t) * 6, 9 + Math.sin(t) * 6, 2.8, 2.8, M.hoja, -0.1 - 0.12 * Math.sin(t + 0.8));
      for (const [x, y] of [[4, 6], [14, 7], [6, 14], [10, 3]]) c.rect(x, y, 2, 2, M.oro[4]);
      cojin(c, 4, 14, 6, 4, 2, M.rojo, 2); cojin(c, 10, 14, 6, 4, 2, M.rojo, 2); c.rect(7, 18, 2, 3, M.rojo[2]).rect(11, 18, 2, 3, M.rojo[2]);
    }),
    puerta_izquierda: puerta(true),
    puerta_derecha: puerta(false),

    // — Pasos entre estancias —
    puerta_ninos: portal('ninos', 36), puerta_padres: portal('padres', 36), puerta_abuelos: portal('abuelos', 36), puerta_tios: portal('tios', 36),
    puerta_bano: portal('bano', 36), puerta_juegos: portal('juegos', 36), puerta_recibidor: portal('recibidor', 50), puerta_cocina: portal('cocina', 36),
    puerta_casa: portal('casa', 46, true), puerta_cabana: portal('cabana', 36, true),
    columna: dibujo(20, 54, (c) => {
      mueble(c, 2, 43, 16, 4, 6, M.clara); cilindro(c, 5, 9, 10, 35, M.clara); for (const x of [8, 11]) c.rect(x, 12, 1, 30, M.clara[2]);
      mueble(c, 1, 1, 18, 6, 5, M.clara); c.rect(5, 12, 10, 1, M.clara[0]);
      for (let i = 0; i < 15; i++) { const x = 5 + (i % 5) * 2.4; esfera(c, x, 14 + i * 2 , 1.9, 1.7, M.hoja, 0.06); if (i % 3 === 1) c.rect(x, 14 + i * 2, 2, 2, M.rojo[4]); }
    }),

    // — Dormitorios —
    cama_doble: cama(M.azul, M.blanco[5]),
    cama_abuelos: cama(M.morado, M.oro[4]),
    cama_tios: cama(M.naranja, M.oro[5]),
    litera: dibujo(50, 76, (c) => {
      const piso = (y, m) => {
        cojin(c, 3, y, 44, 24, 3, M.blanco, 3); cojin(c, 5, y + 3, 11, 15, 4, M.blanco, 4, 0.25); cojin(c, 18, y, 29, 23, 3, m, 4);
        for (let j = y + 5; j < y + 18; j += 6) for (let i = 22 + (j % 2) * 3; i < 42; i += 7) c.rect(i, j, 2, 2, M.oro[4]);
        frente(c, 2, y + 23, 46, 7, M.pino); c.rect(2, y + 22, 46, 1, M.pino[5]);
      };
      c.rect(4, 34, 42, 38, M.oscura[0]);
      piso(43, M.azul);
      c.rect(4, 38, 42, 7, M.oscura[0]);
      piso(8, M.rosa);
      for (const x of [1, 45]) { cilindro(c, x, 3, 4, 71, M.madera); esfera(c, x + 1.5, 3, 2.4, 2.4, M.madera, 0.15); }
      for (const x of [31, 41]) cilindro(c, x, 32, 2, 42, M.clara);
      for (let y = 38; y < 72; y += 7) c.rect(33, y, 8, 1, M.clara[5]).rect(33, y + 1, 8, 1, M.clara[2]).rect(33, y + 2, 8, 1, M.oscura[0]);
    }),
    mesilla: dibujo(18, 32, (c) => {
      mueble(c, 1, 14, 16, 6, 11, M.madera); cajon(c, 4, 22, 10, 6, M.madera);
      cilindro(c, 8, 11, 2, 5, M.oro); c.ellipse(8.5, 16, 3, 1.3, M.oro[2]);
      for (let j = 0; j < 9; j++) cilindro(c, 5 - Math.floor(j / 3), 2 + j, 8 + Math.floor(j / 3) * 2, 1, ['#d08a30', '#f0b850', '#ffd070', '#ffe08a', '#ffefb0', '#fffbe0']);
    }),
    armario: dibujo(34, 50, (c) => {
      mueble(c, 1, 1, 32, 7, 40, M.madera);
      cajon(c, 3, 11, 13, 25, M.madera, 9, 12); cajon(c, 18, 11, 13, 25, M.madera, 2, 12); cajon(c, 3, 38, 28, 7, M.madera);
    }),
    estanteria: dibujo(34, 50, (c) => {
      mueble(c, 1, 1, 32, 7, 40, M.madera);
      for (const y of [11, 23, 35]) { hueco(c, 4, y, 26, 10, M.oscura); lomos(c, 6, y + 1, 22, 9); }
      esfera(c, 26, 8, 3, 3, M.rojo); esfera(c, 7, 4, 3.5, 3.5, M.azul);
    }),
    juguetes: dibujo(36, 34, (c) => {
      esfera(c, 9, 11, 6, 6, M.oro); c.rect(4, 11, 11, 2, M.rojo[3]);
      esfera(c, 27, 6, 1.8, 1.8, M.pino); esfera(c, 21, 6, 1.8, 1.8, M.pino); esfera(c, 24, 14, 5, 5, M.pino); esfera(c, 24, 9, 4.5, 4.2, M.pino, 0.08);
      c.px(22, 8, '#21112b').px(26, 8, '#21112b').rect(23, 10, 2, 1, '#21112b');
      frente(c, 2, 17, 32, 16, M.rojo); c.rect(1, 15, 34, 2, M.rojo[5]).rect(1, 17, 34, 1, M.rojo[0]); cajon(c, 12, 21, 12, 8, M.oro, null);
    }),
    puf: dibujo(28, 24, (c) => { esfera(c, 13.5, 13, 12.5, 9.5, M.morado); c.ellipse(13, 7, 5, 2, M.morado[5]).px(13, 7, M.morado[1]); for (const x of [6, 21]) for (let y = 9; y < 19; y++) c.px(x + (x < 13 ? -1 : 1) * Math.round((y - 9) / 6), y, M.morado[1]); }),
    maletas: dibujo(32, 40, (c) => {
      const maleta = (x, y, w, h, m) => { mueble(c, x, y, w, 5, h, m); for (const i of [5, w - 8]) c.rect(x + i, y, 3, h + 4, M.oro[3]).rect(x + i, y, 1, h + 4, M.oro[5]); };
      maleta(2, 20, 28, 14, M.azul); maleta(5, 6, 22, 11, M.cuero); c.rect(13, 3, 6, 1, M.oscura[2]).rect(12, 4, 1, 3, M.oscura[2]).rect(19, 4, 1, 3, M.oscura[2]);
    }),

    // — Salón y comedor —
    chimenea: dibujo(60, 66, (c) => {
      frente(c, 14, 1, 32, 26, M.ladrillo); frente(c, 4, 26, 52, 39, M.ladrillo);
      for (let y = 3; y < 64; y += 5) for (let x = 5 + ((y % 2) * 4); x < 55; x += 9) if (y > 27 || (x > 14 && x < 38)) c.rect(x, y, 8, 4, M.ladrillo[r() > 0.55 ? 3 : 2]).rect(x, y, 8, 1, M.ladrillo[4]).rect(x, y + 4, 9, 1, M.ladrillo[0]);
      mueble(c, 1, 21, 58, 6, 5, M.clara); c.rect(3, 32, 54, 1, M.ladrillo[0]);
      c.suave(14, 37, 32, 28, 9, M.piedra[1]).suave(14, 36, 32, 28, 9, M.piedra[4]).suave(17, 39, 26, 26, 8, '#1a0f1c').rect(17, 50, 26, 15, '#1a0f1c').rect(19, 42, 3, 20, '#3a1c22');
      fuego(c, 29.5, 54, 1.2); cilindro(c, 20, 60, 20, 4, M.oscura); c.ellipse(20, 61.5, 2, 2, M.clara[4]);
      frente(c, 10, 62, 40, 3, M.piedra);
      for (const x of [6, 50]) { cilindro(c, x, 14, 4, 9, M.rojo); c.rect(x + 1, 11, 2, 3, '#ffd86a'); }
      for (let x = 16; x < 44; x += 3) esfera(c, x, 21, 3, 2.4, M.hoja, 0.05);
      for (const x of [20, 30, 39]) c.rect(x, 20, 2, 2, M.rojo[4]);
    }),
    sofa_espalda: dibujo(72, 40, (c) => {
      cojin(c, 6, 1, 60, 16, 5, M.cuero, 5, 0.2); for (const x of [26, 46]) c.rect(x, 3, 1, 12, M.cuero[1]);
      cojin(c, 10, 2, 13, 11, 4, M.mostaza, 4); cojin(c, 49, 2, 13, 11, 4, M.verde, 4);
      cojin(c, 1, 4, 10, 32, 5, M.cuero, 4); cojin(c, 61, 4, 10, 32, 5, M.cuero, 4);
      cojin(c, 3, 13, 66, 10, 5, M.cuero, 4, 0.18); frente(c, 4, 21, 64, 15, M.cuero);
      for (const x of [25, 46]) c.rect(x, 23, 1, 11, M.cuero[1]).rect(x + 1, 23, 1, 11, M.cuero[4]);
      for (const x of [5, 63]) cilindro(c, x, 36, 4, 3, M.oscura);
    }),
    sillon: sillon(M.mostaza),
    sillon_rojo: sillon(M.cuero),
    mesa_centro: dibujo(44, 32, (c) => {
      c.rect(5, 20, 34, 7, M.oscura[0]); for (const x of [3, 37]) cilindro(c, x, 18, 4, 13, M.madera);
      frente(c, 2, 17, 40, 5, M.madera); tapa(c, 1, 3, 42, 15, M.clara, 3);
      mueble(c, 7, 5, 11, 7, 2, M.azul); c.ellipse(31, 12, 5, 2.6, M.madera[2]).ellipse(30, 10.5, 5, 3, M.blanco[5]); cilindro(c, 28, 5, 5, 5, M.rojo); c.rect(28, 5, 5, 1, M.oscura[1]).px(30, 2, M.blanco[4]).px(31, 0, M.blanco[4]);
    }),
    mesa_comedor: dibujo(124, 92, (c) => {
      for (const x of [22, 42, 62, 82]) silla(c, x, 1);
      silla(c, 2, 31); silla(c, 106, 31);
      c.rect(20, 60, 84, 12, M.oscura[0]);
      // Mantel: cae por delante con pliegues
      for (let x = 12; x < 111; x++) { const o = Math.round(1.3 * Math.sin(x / 3.2)); for (let y = 52; y < 69 + o; y++) c.px(x, y, tono(M.blanco, 0.6 + 0.25 * Math.sin(x / 3.2) - (y - 52) * 0.012, x, y, 0.3)); }
      cojin(c, 11, 18, 101, 38, 9, M.blanco, 3, 0.2);
      c.rect(14, 33, 95, 9, M.rojo[3]).rect(14, 33, 95, 1, M.rojo[5]).rect(14, 41, 95, 1, M.rojo[1]);
      for (let x = 18; x < 108; x += 8) c.rect(x, 37, 2, 1, M.oro[4]);
      for (const x of [29, 49, 69, 89]) { plato(c, x, 25); plato(c, x, 49); c.rect(x + 7, 23, 1, 4, M.metal[2]).rect(x + 7, 47, 1, 4, M.metal[2]); }
      plato(c, 20, 37); plato(c, 102, 37);
      c.ellipse(61, 40, 12, 5, M.rojo[1]).ellipse(60, 38, 12, 5.5, M.metal[4]).ellipse(60, 37.5, 9.5, 4, M.metal[2]);
      esfera(c, 60, 32, 9, 6.5, M.pino); esfera(c, 51, 35, 3, 2.4, M.pino, 0.1); esfera(c, 69, 35, 3, 2.4, M.pino, 0.05);
      for (const x of [38, 80]) { c.ellipse(x + 1, 39, 4, 2, M.oro[2]).ellipse(x + 1, 38, 4, 2, M.oro[4]); cilindro(c, x, 29, 3, 9, M.crema); c.rect(x + 1, 25, 1, 4, '#ffc84a').px(x + 1, 25, '#fff3c4'); }
      for (const x of [22, 42, 62, 82]) sillaEspaldas(c, x, 66);
      // La banqueta que nadie recuerda haber comprado
      cilindro(c, 104, 80, 2, 10, M.oscura); cilindro(c, 114, 80, 2, 10, M.oscura); esfera(c, 110, 77, 8, 5.5, M.hoja, 0.22);
    }),
    vitrina: dibujo(46, 66, (c) => {
      cojin(c, 2, 1, 42, 16, 8, M.madera, 3); mueble(c, 1, 9, 44, 5, 27, M.madera); mueble(c, 1, 38, 44, 6, 21, M.madera);
      for (const x of [4, 24]) {
        hueco(c, x, 17, 18, 18, M.oscura); c.rect(x, 26, 18, 1, M.madera[4]).rect(x, 27, 18, 1, M.oscura[0]);
        for (const [i, j] of [[5, 22], [13, 22], [5, 31], [13, 31]]) { esfera(c, x + i, j, 3.2, 3.2, M.blanco, 0.1); c.ellipse(x + i, j, 1.3, 1.3, M.azul[4]); }
        for (let k = 0; k < 8; k++) c.px(x + 4 + k, 25 - k, M.agua[5]);
        cajon(c, x, 47, 18, 15, M.madera, x < 10 ? 14 : 2, 7);
      }
    }),
    aparador: dibujo(36, 42, (c) => {
      mueble(c, 1, 14, 34, 9, 18, M.madera); for (const x of [3, 14, 25]) { cajon(c, x, 25, x === 14 ? 9 : 8, 6, M.madera); cajon(c, x, 32, x === 14 ? 9 : 8, 7, M.madera); }
      esfera(c, 9, 12, 4.5, 5, M.azul); c.rect(7, 6, 5, 2, M.azul[4]); esfera(c, 9, 4, 4, 3, M.hoja, 0.1); c.px(7, 3, M.rojo[4]).px(11, 4, M.rojo[4]);
      c.rect(21, 7, 10, 11, M.oro[2]).rect(20, 6, 10, 11, M.oro[4]).rect(22, 8, 6, 7, M.agua[4]).rect(23, 11, 4, 4, M.pino[3]);
    }),
    reloj: dibujo(20, 58, (c) => {
      cojin(c, 2, 1, 16, 16, 6, M.madera, 3); mueble(c, 1, 8, 18, 2, 14, M.madera); mueble(c, 3, 23, 14, 2, 24, M.madera); mueble(c, 1, 47, 18, 3, 7, M.madera);
      esfera(c, 9.5, 14, 6, 6, M.oro); c.ellipse(9.5, 14, 4.6, 4.6, M.crema[5]).rect(9, 10, 1, 5, '#21112b').rect(9, 14, 4, 1, '#21112b');
      hueco(c, 6, 27, 8, 18, M.oscura); c.rect(9, 27, 1, 11, M.oro[3]); esfera(c, 9.5, 39, 2.6, 2.6, M.oro);
    }),
    planta: dibujo(22, 40, (c) => {
      for (const [x, y, k] of [[5, 18, 5], [16, 18, 5], [10, 20, 5], [4, 11, 4.5], [16, 11, 4.5], [10, 12, 5.5], [10, 6, 5]]) esfera(c, x, y, k, k * 0.95, M.hoja, y < 9 ? 0.12 : y > 16 ? -0.12 : 0);
      for (const [x, y] of [[5, 13], [13, 16], [8, 6], [15, 8], [10, 20]]) c.rect(x, y, 2, 2, M.rojo[4]).px(x + 1, y + 1, M.rojo[2]);
      maceta(c, 4, 24, 14, 14);
    }),
    lampara: dibujo(20, 52, (c) => {
      cilindro(c, 9, 14, 2, 33, M.oro); esfera(c, 9.5, 48, 6, 2.6, M.oro);
      for (let j = 0; j < 14; j++) cilindro(c, 5 - Math.floor(j / 4), 1 + j, 10 + Math.floor(j / 4) * 2, 1, ['#c07a2c', '#e8a844', '#ffcc68', '#ffde88', '#ffefb0', '#fffbe0']);
      c.rect(2, 14, 16, 1, '#c98434');
    }),
    cama_perro: dibujo(42, 26, (c) => { esfera(c, 20.5, 14, 19.5, 11, M.cuero); c.ellipse(20.5, 12, 14.5, 6.8, M.cuero[0]); esfera(c, 20.5, 13.5, 13, 5.5, M.crema, 0.1); c.rect(17, 13, 7, 2, M.pino[3]).ellipse(17, 12.5, 1.3, 1.3, M.pino[3]).ellipse(17, 15, 1.3, 1.3, M.pino[3]).ellipse(24, 12.5, 1.3, 1.3, M.pino[3]).ellipse(24, 15, 1.3, 1.3, M.pino[3]); }),

    // — Baño —
    banera: dibujo(52, 38, (c) => {
      for (const x of [8, 40]) cilindro(c, x, 32, 4, 5, M.oro);
      cojin(c, 1, 12, 50, 23, 9, M.blanco, 6); c.suave(1, 6, 50, 20, 9, M.blanco[5]).suave(4, 8, 44, 15, 7, M.blanco[1]).suave(5, 11, 42, 12, 6, M.agua[3]);
      for (const [x, y, k] of [[13, 14, 5], [20, 11, 4], [27, 14, 5], [35, 12, 4], [41, 15, 4], [21, 18, 4]]) esfera(c, x, y, k, k * 0.8, M.blanco, 0.22);
      esfera(c, 30, 8, 4, 3.4, M.oro, 0.1); esfera(c, 32, 4, 2.6, 2.6, M.oro, 0.15); c.rect(34, 4, 3, 1, M.naranja[3]).px(32, 3, '#21112b');
      cilindro(c, 5, 1, 2, 9, M.metal); c.rect(5, 1, 8, 2, M.metal[4]).rect(5, 2, 8, 1, M.metal[2]).rect(11, 3, 2, 2, M.metal[2]);
    }),
    lavabo: dibujo(22, 34, (c) => { cilindro(c, 7, 18, 8, 15, M.blanco); cojin(c, 1, 9, 20, 13, 5, M.blanco, 4); c.suave(1, 8, 20, 10, 4, M.blanco[5]).suave(4, 10, 14, 6, 3, M.blanco[1]).suave(5, 12, 12, 4, 2, M.agua[3]); cilindro(c, 10, 4, 2, 7, M.metal); c.rect(8, 4, 6, 1, M.metal[5]); }),
    vater: dibujo(22, 34, (c) => { mueble(c, 3, 1, 16, 4, 10, M.blanco); esfera(c, 15, 3, 1.5, 1.2, M.oro); cilindro(c, 6, 24, 10, 9, M.blanco); esfera(c, 10.5, 21, 9, 7, M.blanco); c.ellipse(10.5, 19, 8.6, 5.6, M.blanco[5]).ellipse(10.5, 19, 6, 3.6, M.blanco[1]).ellipse(10.5, 20, 5, 2.6, M.agua[3]); }),

    // — Sala de juegos —
    billar: dibujo(86, 60, (c) => {
      c.rect(8, 40, 70, 12, M.oscura[0]); for (const x of [6, 72]) cilindro(c, x, 42, 8, 17, M.madera);
      frente(c, 2, 36, 82, 12, M.madera); tapa(c, 1, 2, 84, 36, M.madera, 5);
      c.suave(7, 7, 72, 26, 2, M.verde[0]).suave(8, 9, 71, 24, 2, M.verde[3]).rect(8, 7, 71, 2, M.verde[1]);
      for (let x = 10; x < 77; x++) for (let y = 10; y < 32; y++) if (x + y * 1.6 < 62) c.px(x, y, (x + y) % 2 ? M.verde[4] : M.verde[3]);
      for (const [x, y] of [[7, 8], [42, 6], [78, 8], [7, 33], [42, 35], [78, 33]]) c.ellipse(x, y, 3.4, 2.8, M.oro[2]).ellipse(x, y, 2.6, 2.2, '#1a0f1c');
      for (const [x, y, m] of [[22, 17, M.oro], [27, 20, M.rojo], [22, 23, M.azul], [17, 20, M.morado], [32, 24, M.naranja], [56, 23, M.blanco]]) { c.ellipse(x + 1.5, y + 2, 2.4, 1.6, M.verde[1]); esfera(c, x, y, 2.5, 2.5, m, 0.15); }
      for (let i = 0; i < 28; i++) c.px(48 + i, 30 - Math.floor(i / 2.3), i > 20 ? M.madera[4] : M.crema[5]).px(48 + i, 31 - Math.floor(i / 2.3), i > 20 ? M.madera[1] : M.crema[2]).px(49 + i, 32 - Math.floor(i / 2.3), M.verde[1]);
    }),
    cajas_juegos: dibujo(34, 36, (c) => { const k = (x, y, w, m) => { mueble(c, x, y, w, 5, 7, m); c.rect(x + 5, y + 7, w - 10, 3, m[5]); }; k(2, 23, 30, M.azul); k(4, 15, 25, M.oro); k(3, 8, 26, M.verde); k(8, 1, 19, M.rojo); }),

    // — Cocina y recibidor —
    nevera: dibujo(22, 52, (c) => { mueble(c, 1, 2, 20, 6, 43, M.blanco); c.rect(2, 23, 18, 1, M.blanco[0]).rect(2, 24, 18, 1, M.blanco[5]); for (const [y, h] of [[12, 8], [27, 11]]) cilindro(c, 16, y, 2, h, M.metal); esfera(c, 7, 14, 2, 2, M.oro); c.rect(5, 28, 6, 7, M.crema[5]).rect(6, 30, 3, 3, M.rojo[4]).rect(5, 28, 6, 1, M.rojo[3]); }),
    encimera: encimera((c) => { armarios(c); cilindro(c, 4, 3, 8, 8, M.rojo); c.ellipse(7.5, 3, 4, 1.5, M.crema[5]).ellipse(7.5, 11.5, 5, 1, M.crema[2]); }),
    encimera_tarta: encimera((c) => { armarios(c); c.ellipse(7.5, 11, 7, 2.6, M.crema[1]).ellipse(7.5, 10, 7, 2.6, M.metal[5]); cilindro(c, 2, 5, 12, 5, M.oscura); c.ellipse(7.5, 5, 6, 2.2, M.rosa[5]); for (const x of [4, 7, 10]) c.rect(x, 3, 2, 2, M.rojo[4]); }),
    horno: encimera((c) => { frente(c, 0, 16, 16, 17, M.metal); c.rect(1, 21, 14, 9, M.carbon[1]).rect(3, 23, 10, 5, '#f0803a').rect(3, 26, 10, 2, '#ffc84a').rect(2, 19, 12, 1, M.metal[5]).rect(3, 17, 2, 1, M.rojo[4]).rect(11, 17, 2, 1, M.rojo[4]).rect(0, 7, 16, 8, M.carbon[3]).rect(0, 15, 16, 1, M.metal[5]).ellipse(7.5, 12, 5, 2, M.rojo[4]); cilindro(c, 3, 3, 9, 8, M.azul); c.ellipse(7.5, 3, 4.6, 1.6, M.azul[5]).ellipse(7.5, 3.2, 3.4, 1, M.naranja[4]).rect(12, 5, 3, 1, M.carbon[2]); }),
    fregadero: encimera((c) => { armarios(c); c.suave(2, 8, 12, 6, 2, M.metal[1]).suave(3, 10, 11, 4, 2, M.agua[3]).rect(4, 11, 5, 1, M.agua[5]); cilindro(c, 7, 2, 2, 7, M.metal); c.rect(7, 2, 5, 1, M.metal[5]).rect(11, 3, 1, 2, M.metal[2]); }),
    isla_cocina: dibujo(64, 44, (c) => {
      mueble(c, 1, 5, 62, 16, 22, M.pino); tapa(c, 0, 4, 64, 17, M.clara, 2); for (const x of [5, 24, 43]) cajon(c, x, 25, 16, 14, M.pino);
      c.ellipse(13, 13, 7, 4, M.clara[1]).ellipse(12, 12, 7, 4, M.blanco[5]).ellipse(12, 12, 4.5, 2.2, M.blanco[2]); cilindro(c, 25, 2, 9, 11, M.azul); c.ellipse(29, 2.5, 4.4, 1.8, M.crema[5]).rect(25, 6, 9, 2, M.blanco[5]);
    }),
    barril: dibujo(22, 32, (c) => { esfera(c, 10.5, 18, 9.6, 14, M.madera); cilindro(c, 2, 8, 18, 20, M.madera); for (const x of [6, 10, 14]) c.rect(x, 7, 1, 22, M.madera[1]); for (const y of [11, 23]) { cilindro(c, 1, y, 20, 3, M.metal); c.rect(1, y + 3, 20, 1, M.madera[0]); } c.ellipse(10.5, 6, 8.5, 3.4, M.madera[1]).ellipse(10.5, 5.5, 7.5, 2.7, M.clara[4]); }),
    perchero: dibujo(26, 50, (c) => { esfera(c, 12.5, 46, 8, 3, M.oscura); cilindro(c, 12, 2, 3, 44, M.madera); c.rect(4, 6, 18, 2, M.madera[4]); cojin(c, 1, 8, 11, 24, 4, M.rojo, 4); c.rect(6, 12, 1, 18, M.rojo[1]); cojin(c, 14, 8, 11, 21, 4, M.azul, 4); c.rect(19, 12, 1, 15, M.azul[1]); cojin(c, 8, 9, 4, 18, 2, M.oro, 2); esfera(c, 13, 4, 6, 3.4, M.verde); }),
  };
}

