/** Muebles: pasos entre estancias. */
import { M, cilindro, cojin, dibujo, esfera, mueble } from '../volumen.mjs';
import { hueco } from './piezas.mjs';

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

export const pasos = () => ({
  puerta_ninos: portal('ninos', 36), puerta_padres: portal('padres', 36), puerta_abuelos: portal('abuelos', 36), puerta_tios: portal('tios', 36),
  puerta_bano: portal('bano', 36), puerta_juegos: portal('juegos', 36), puerta_recibidor: portal('recibidor', 50), puerta_cocina: portal('cocina', 36),
  puerta_casa: portal('casa', 46, true), puerta_cabana: portal('cabana', 36, true),
  columna: dibujo(20, 54, (c) => {
    mueble(c, 2, 43, 16, 4, 6, M.clara); cilindro(c, 5, 9, 10, 35, M.clara); for (const x of [8, 11]) c.rect(x, 12, 1, 30, M.clara[2]);
    mueble(c, 1, 1, 18, 6, 5, M.clara); c.rect(5, 12, 10, 1, M.clara[0]);
    for (let i = 0; i < 15; i++) { const x = 5 + (i % 5) * 2.4; esfera(c, x, 14 + i * 2 , 1.9, 1.7, M.hoja, 0.06); if (i % 3 === 1) c.rect(x, 14 + i * 2, 2, 2, M.rojo[4]); }
  }),
});
