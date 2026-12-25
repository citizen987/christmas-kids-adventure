/** Muebles y decoración de la casa grande y su jardín. Mismas reglas que `muebles.mjs`. */
import { azar } from './lienzo.mjs';
import { make, caja, cama, copa, sofa } from './muebles.mjs';
import { P } from './paleta.mjs';

const CUERO = ['#a8483c', '#6e2a28', '#c96a55'];
const PIEDRA = ['#9d999b', '#77747b', '#bdb9b6'];
const LUZ = '#ffe9a8';

/** Alfombra oriental: borde con flecos, cenefa y medallón. */
const persa = (w, h, base, borde, claro) => make(w, h, (c) => {
  for (let y = 2; y < h - 2; y += 2) c.rect(0, y, w, 1, P.crema);
  c.suave(2, 0, w - 4, h, 4, borde).suave(4, 2, w - 8, h - 4, 3, base).suave(7, 5, w - 14, h - 10, 3, claro).suave(8, 6, w - 16, h - 12, 3, base);
  for (let x = 12; x < w - 12; x += 7) c.rect(x, 3, 2, 1, claro).rect(x, h - 4, 2, 1, claro);
  c.ellipse(w / 2 - 0.5, h / 2 - 0.5, w * 0.2, h * 0.24, claro).ellipse(w / 2 - 0.5, h / 2 - 0.5, w * 0.17, h * 0.18, borde).ellipse(w / 2 - 0.5, h / 2 - 0.5, w * 0.07, h * 0.08, claro);
  for (const x of [w * 0.16, w * 0.84]) c.ellipse(x, h / 2 - 0.5, 4, 3, claro).ellipse(x, h / 2 - 0.5, 2, 1.5, borde);
}, false);

const llama = (c, x, y, k = 1) => c.ellipse(x, y, 6 * k, 5 * k, P.rojo).ellipse(x, y + 1, 4.5 * k, 4 * k, '#f08a3c').ellipse(x, y + 2, 2.5 * k, 3 * k, P.oro).rect(x - 4, y - 7, 1, 4, P.rojo).rect(x + 2, y - 8, 1, 5, '#f08a3c');

const copaNevada = (c, cx, y, rx, ry) => {
  c.ellipse(cx, y, rx, ry, P.verdeO).ellipse(cx, y - 1, rx - 1, ry - 1.5, P.verde);
  const r = azar(Math.round(cx * 7 + rx));
  for (let i = 0; i < rx * 2; i++) c.px(cx + (r() - 0.5) * rx * 1.7, y + r() * ry * 0.8, r() > 0.5 ? P.verdeC : P.verdeO);
};

const silla = (c, x, y, deEspaldas) => {
  if (deEspaldas) c.suave(x, y, 14, 20, 4, P.maderaO).suave(x + 1, y + 1, 12, 13, 4, P.madera).rect(x + 4, y + 4, 1, 9, P.maderaO).rect(x + 9, y + 4, 1, 9, P.maderaO);
  else c.suave(x, y, 14, 18, 5, P.maderaO).suave(x + 2, y + 2, 10, 12, 4, CUERO[0]).rect(x + 4, y + 3, 5, 1, CUERO[2]);
};

const plato = (c, x, y) => c.ellipse(x, y, 5, 3.5, P.grisC).ellipse(x, y, 3.5, 2.2, P.blanco).rect(x + 6, y - 2, 1, 4, P.gris);

const cortina = (c, x, w, color, claro) => {
  c.suave(x, 2, w, 24, 2, color);
  for (let i = 1; i < w; i += 3) c.rect(x + i, 4, 1, 21, claro);
};

export const decorado = () => ({
  // — Dormitorios —
  litera: make(46, 70, (c) => {
    c.rect(2, 4, 4, 64, P.maderaO).rect(40, 4, 4, 64, P.maderaO);
    const cama1 = (y, manta, dibujo) => {
      c.suave(3, y, 40, 26, 3, P.madera).suave(5, y + 2, 36, 20, 4, P.blanco).suave(6, y + 3, 11, 15, 3, P.nieveO).suave(6, y + 3, 10, 13, 3, P.blanco).suave(18, y + 2, 23, 20, 3, manta);
      for (let j = y + 5; j < y + 20; j += 5) for (let i = 21 + (j % 2) * 2; i < 39; i += 6) c.rect(i, j, 2, 2, dibujo);
      c.rect(3, y + 22, 40, 4, P.maderaC).rect(3, y + 25, 40, 1, P.maderaO);
    };
    cama1(36, P.azul, P.oro);
    c.rect(6, 62, 34, 5, P.maderaO);
    cama1(6, '#e58fa8', P.oro);
    c.rect(30, 30, 2, 38, P.maderaC).rect(39, 30, 2, 38, P.maderaC);
    for (let y = 34; y < 66; y += 6) c.rect(30, y, 11, 2, P.maderaC);
  }),
  cama_tios: cama(50, '#c9683c', '#94452a', P.oro, 2),
  cama_perro: make(42, 24, (c) => {
    c.ellipse(20.5, 12, 19.5, 11, CUERO[1]).ellipse(20.5, 10, 19.5, 9.5, CUERO[0]).ellipse(20.5, 11, 14, 6.5, P.crema).ellipse(20.5, 12, 12, 5, P.blanco);
    c.rect(17, 11, 7, 2, P.cremaO).ellipse(17, 10.5, 1.2, 1.2, P.cremaO).ellipse(17, 13, 1.2, 1.2, P.cremaO).ellipse(24, 10.5, 1.2, 1.2, P.cremaO).ellipse(24, 13, 1.2, 1.2, P.cremaO);
  }),
  comedero: make(22, 14, (c) => c.ellipse(10.5, 8, 9.5, 5, P.rojoO).ellipse(10.5, 6, 9, 4, P.rojo).ellipse(10.5, 5.5, 7, 2.6, P.maderaO).rect(6, 4, 2, 2, P.madera).rect(11, 5, 2, 2, P.madera).rect(14, 4, 2, 2, P.madera)),
  pelota: make(12, 12, (c) => c.ellipse(5.5, 5.5, 4.5, 4.5, P.oro).rect(1, 5, 10, 1, P.rojo).rect(2, 4, 7, 1, P.rojo).px(4, 3, P.blanco)),
  puf: make(26, 20, (c) => c.ellipse(12.5, 11, 11.5, 7.5, P.moradoO).ellipse(12.5, 9, 11.5, 7, P.morado).ellipse(10, 6.5, 6, 3, '#a274bb')),
  maletas: make(30, 34, (c) => c.suave(2, 14, 26, 19, 3, P.azulO).suave(2, 14, 26, 16, 3, P.azul).rect(7, 14, 2, 18, P.oro).rect(21, 14, 2, 18, P.oro).suave(5, 3, 18, 12, 2, CUERO[0]).rect(12, 0, 5, 1, P.linea).rect(11, 1, 1, 2, P.linea).rect(17, 1, 1, 2, P.linea).rect(8, 6, 4, 3, P.crema)),
  banderines: make(54, 20, (c) => {
    const k = [P.rojo, P.oro, P.verde, P.azul, P.morado, P.rojoC];
    for (let x = 0; x < 54; x++) c.px(x, 2 + Math.round(Math.sin((x / 53) * Math.PI) * 5), P.linea);
    k.forEach((color, i) => { const x = 3 + i * 9; const y = 3 + Math.round(Math.sin((x + 3) / 53 * Math.PI) * 5); for (let j = 0; j < 7; j++) c.rect(x + Math.floor(j / 2), y + j, 7 - Math.floor(j / 2) * 2, 1, color); });
  }, false),
  estante: make(38, 22, (c) => {
    const k = [P.rojo, P.azul, P.oro, P.verde, P.morado, P.rojoC];
    const r = azar(5);
    for (let x = 3; x < 26; x += 3) { const h = 8 + Math.floor(r() * 5); c.rect(x, 17 - h, 3, h, k[Math.floor(r() * 6)]).rect(x + 2, 17 - h, 1, h, P.linea); }
    c.ellipse(30, 13, 3, 3.5, P.azulC).rect(1, 17, 36, 3, P.maderaC).rect(1, 19, 36, 1, P.maderaO);
  }, false),
  ventana_cortina: make(46, 30, (c) => {
    c.rect(10, 3, 26, 22, P.maderaO).rect(12, 5, 22, 18, '#9cc9e8').rect(12, 5, 22, 7, '#bfe0f2').rect(22, 5, 2, 18, P.madera).rect(12, 13, 22, 2, P.madera);
    c.rect(12, 20, 22, 3, P.blanco).rect(14, 8, 1, 1, P.blanco).rect(29, 9, 1, 1, P.blanco).rect(18, 17, 1, 1, P.blanco);
    cortina(c, 3, 10, '#c4623c', '#dd8055'); cortina(c, 33, 10, '#c4623c', '#dd8055');
    c.rect(1, 1, 44, 2, P.maderaO).rect(8, 25, 30, 2, P.maderaC);
  }, false),
  alfombra_juegos: make(92, 48, (c) => {
    c.suave(0, 0, 92, 48, 6, '#2f7f78').suave(2, 2, 88, 44, 5, '#4aa79a');
    for (let t = 0; t < 6.3; t += 0.01) c.ellipse(45 + Math.cos(t) * 32, 23 + Math.sin(t) * 14, 3, 3, '#e6d9a8');
    for (let t = 0; t < 6.3; t += 0.2) c.px(45 + Math.cos(t) * 32, 23 + Math.sin(t) * 14, P.gris);
    c.rect(38, 18, 9, 8, P.rojo).rect(37, 16, 11, 3, P.rojoO).rect(41, 22, 3, 4, P.oro).ellipse(56, 23, 4, 4, P.verde).ellipse(31, 24, 3, 3, P.verde).suave(74, 20, 8, 5, 2, P.azul).suave(20, 8, 8, 5, 2, P.oro);
  }, false),
  alfombra_oro: persa(100, 56, '#d9a648', '#a87328', '#f0d48a'),
  alfombra_persa: persa(78, 40, CUERO[0], CUERO[1], '#e0a565'),
  alfombra_grande: persa(144, 82, CUERO[0], CUERO[1], '#e0a565'),

  // — Salón, comedor y cocina —
  sofa_rojo: make(70, 34, (c) => {
    c.suave(2, 2, 66, 20, 7, CUERO[2]).suave(2, 5, 66, 27, 6, CUERO[0]).suave(2, 27, 66, 6, 3, CUERO[1]);
    for (const x of [24, 45]) c.rect(x, 8, 1, 18, CUERO[1]);
    c.suave(1, 6, 8, 26, 4, CUERO[0]).suave(61, 6, 8, 26, 4, CUERO[0]).suave(2, 6, 6, 5, 2, CUERO[2]).suave(62, 6, 6, 5, 2, CUERO[2]);
  }),
  sillon_rojo: sofa(30, CUERO[0], CUERO[1], CUERO[2], 1),
  mesa_centro: make(46, 28, (c) => c.rect(4, 17, 4, 10, P.maderaO).rect(38, 17, 4, 10, P.maderaO).suave(1, 3, 44, 18, 4, P.maderaO).suave(1, 1, 44, 17, 4, P.maderaC).suave(4, 3, 38, 12, 3, '#d79c64').rect(10, 6, 9, 6, P.azulO).rect(11, 6, 7, 5, P.azul).ellipse(31, 9, 5, 3, P.blanco).ellipse(31, 8.5, 3, 1.5, P.maderaO)),
  television: make(32, 34, (c) => c.rect(9, 0, 1, 7, P.gris).rect(20, 0, 1, 7, P.gris).rect(6, 27, 3, 6, P.maderaO).rect(23, 27, 3, 6, P.maderaO).suave(1, 7, 30, 21, 4, P.maderaO).suave(1, 6, 30, 20, 4, P.madera).suave(3, 8, 20, 16, 4, P.carbon).suave(5, 10, 16, 12, 3, '#7fa7b8').rect(7, 11, 5, 2, P.hieloC).ellipse(27, 12, 1.5, 1.5, P.oro).ellipse(27, 17, 1.5, 1.5, P.oro)),
  vitrina: make(42, 52, (c) => {
    c.suave(1, 1, 40, 14, 7, P.maderaC); caja(c, 1, 8, 40, 43, 2);
    c.rect(4, 11, 34, 20, P.maderaO).rect(20, 11, 2, 20, P.madera).rect(4, 20, 34, 2, P.madera);
    for (const [x, y] of [[8, 16], [15, 16], [26, 16], [33, 16], [8, 26], [15, 26], [26, 26], [33, 26]]) c.ellipse(x, y, 2.6, 2.6, P.blanco).ellipse(x, y, 1.2, 1.2, P.azulC);
    c.rect(4, 34, 16, 13, P.maderaC).rect(22, 34, 16, 13, P.maderaC).rect(17, 39, 1, 3, P.oro).rect(24, 39, 1, 3, P.oro);
  }),
  /** Diez sillas y, en una esquina, la banqueta que nadie sabe para quién es. */
  mesa_comedor: make(122, 86, (c) => {
    for (const x of [22, 42, 62, 82]) silla(c, x, 1, false);
    silla(c, 3, 30, false); silla(c, 105, 30, false);
    c.suave(12, 22, 98, 42, 14, P.maderaO).suave(12, 18, 98, 40, 14, P.blanco).suave(15, 21, 92, 34, 12, '#fffdf8');
    for (let x = 16; x < 106; x++) if (Math.floor(x / 5) % 2) c.rect(x, 57, 1, 5, P.nieveO); else c.rect(x, 57, 1, 5, P.blanco);
    c.rect(18, 34, 86, 9, P.rojo).rect(18, 34, 86, 1, P.rojoC).rect(18, 42, 86, 1, P.rojoO);
    for (const x of [29, 49, 69, 89]) { plato(c, x, 27); plato(c, x, 50); }
    plato(c, 21, 38); plato(c, 97, 38);
    c.ellipse(59, 38, 10, 5.5, P.oroO).ellipse(59, 35, 7, 5, P.madera).ellipse(57, 33, 3.5, 2, P.maderaC).ellipse(51, 36, 2, 2, P.maderaC).ellipse(67, 36, 2, 2, P.maderaC);
    for (const x of [38, 80]) c.rect(x, 34, 3, 6, P.blanco).rect(x + 1, 31, 1, 3, P.oro);
    for (const x of [22, 42, 62, 82]) silla(c, x, 62, true);
    c.ellipse(108, 73, 7, 4, '#438c3c').ellipse(108, 71, 7, 4, '#6cc04a').rect(103, 74, 2, 9, P.maderaO).rect(111, 74, 2, 9, P.maderaO);
  }),
  isla_cocina: make(62, 40, (c) => {
    c.rect(3, 14, 56, 24, P.madera).rect(3, 36, 56, 2, P.maderaO).suave(1, 2, 60, 16, 3, P.maderaC).suave(3, 3, 56, 12, 3, '#d79c64');
    for (const x of [6, 25, 44]) c.rect(x, 21, 13, 12, P.maderaC).px(x + 6, 26, P.oro).px(x + 7, 26, P.oro);
    c.ellipse(12, 9, 5, 3.5, P.blanco).ellipse(12, 8.5, 3, 1.8, P.nieveO).suave(22, 1, 7, 10, 2, P.rojo).rect(22, 3, 7, 1, P.blanco);
  }),
  campana: make(26, 24, (c) => c.rect(9, 0, 8, 14, P.gris).rect(9, 0, 2, 14, P.grisC).suave(2, 13, 22, 9, 3, P.grisO).suave(2, 12, 22, 7, 3, P.grisC), false),
  aplique: make(16, 22, (c) => {
    c.ellipse(7.5, 9, 7, 8, '#f6dfa0').ellipse(7.5, 9, 4.5, 5.5, LUZ).ellipse(7.5, 9, 2, 3.5, P.blanco).rect(6, 14, 4, 5, P.oroO).rect(5, 13, 6, 1, P.oro);
  }, false),
  banera_patas: make(46, 30, (c) => c.rect(8, 24, 3, 5, P.oroO).rect(35, 24, 3, 5, P.oroO).suave(1, 7, 44, 19, 9, P.nieveO).suave(1, 5, 44, 18, 9, P.blanco).suave(5, 8, 36, 10, 5, P.hieloO).rect(38, 0, 2, 9, P.oroO).rect(34, 0, 6, 2, P.oroO)),

  // — Despacho y sala de juegos —
  mesa_despacho: make(60, 52, (c) => {
    c.rect(3, 16, 54, 18, P.madera).rect(3, 33, 54, 1, P.maderaO).suave(1, 7, 58, 13, 3, P.maderaC);
    for (const x of [5, 43]) c.rect(x, 22, 12, 4, P.maderaC).rect(x, 28, 12, 4, P.maderaC).px(x + 6, 24, P.oro).px(x + 6, 30, P.oro);
    c.rect(24, 9, 12, 7, P.blanco).rect(26, 11, 7, 1, P.gris).rect(26, 13, 8, 1, P.gris).rect(9, 3, 2, 9, P.oroO).suave(5, 0, 10, 6, 2, P.verde).rect(47, 7, 7, 5, P.rojoO).rect(47, 5, 7, 3, P.oro);
    c.rect(28, 42, 4, 8, P.carbon).suave(21, 34, 18, 13, 5, CUERO[1]).suave(21, 28, 18, 15, 6, CUERO[0]).rect(25, 30, 9, 1, CUERO[2]).rect(24, 49, 12, 2, P.carbon);
  }),
  globo_terraqueo: make(22, 34, (c) => c.rect(10, 22, 2, 8, P.oroO).ellipse(10.5, 31, 6, 1.6, P.maderaO).ellipse(10.5, 11.5, 9.5, 9.5, P.oro).ellipse(10.5, 11.5, 8, 8, P.azul).ellipse(8, 8, 3, 3, P.verdeC).ellipse(13, 13, 3.5, 3, P.verdeC).ellipse(7, 15, 2, 2, P.verdeC)),
  billar: make(86, 56, (c) => {
    for (const x of [8, 40, 72]) c.rect(x, 40, 6, 15, P.maderaO);
    c.suave(1, 6, 84, 42, 7, P.maderaO).suave(1, 2, 84, 40, 7, P.madera).suave(6, 6, 74, 31, 4, P.verdeO).suave(7, 8, 72, 28, 4, P.verde);
    for (const [x, y] of [[7, 8], [42, 7], [78, 8], [7, 35], [42, 36], [78, 35]]) c.ellipse(x, y, 2.5, 2.2, P.linea);
    [[22, 18, P.oro], [25, 21, P.rojo], [22, 24, P.azul], [28, 18, P.morado], [28, 24, P.rojoC], [52, 26, P.blanco]].forEach(([x, y, k]) => c.ellipse(x, y, 1.6, 1.6, k).px(x - 1, y - 1, P.blanco));
    for (let i = 0; i < 26; i++) c.rect(48 + i, 30 - Math.floor(i / 2.2), 2, 1, i > 20 ? P.maderaO : P.crema);
  }),
  mesa_juegos: make(48, 44, (c) => {
    c.rect(22, 26, 5, 12, P.maderaO).ellipse(24, 39, 10, 3, P.maderaO).ellipse(23.5, 16, 22.5, 14, P.maderaO).ellipse(23.5, 13.5, 22.5, 12.5, P.madera).ellipse(23.5, 13.5, 19.5, 10, P.verde);
    for (const [x, y, k] of [[13, 10, P.rojo], [20, 7, P.linea], [28, 15, P.rojo], [33, 9, P.linea], [16, 17, P.linea]]) c.rect(x, y, 5, 6, P.blanco).rect(x + 2, y + 2, 1, 2, k);
  }),
  tacos: make(20, 26, (c) => { c.rect(1, 3, 18, 3, P.maderaO).rect(1, 20, 18, 3, P.maderaO); for (const x of [4, 9, 14]) c.rect(x, 0, 2, 12, P.crema).rect(x, 12, 2, 12, P.madera); }, false),
  cajas_juegos: make(32, 30, (c) => c.suave(2, 21, 28, 8, 1, P.azul).rect(2, 22, 28, 2, P.azulC).suave(4, 14, 24, 8, 1, P.oro).rect(8, 17, 14, 2, P.rojo).suave(3, 7, 25, 8, 1, P.verde).rect(6, 10, 8, 2, P.blanco).suave(7, 1, 18, 7, 1, P.rojo).rect(11, 4, 10, 1, P.blanco)),

  // — Recibidor —
  abrigos: make(38, 28, (c) => { c.rect(0, 2, 38, 3, P.maderaC); [[3, P.azul, P.azulO], [14, P.verde, P.verdeO], [25, P.rojo, P.rojoO]].forEach(([x, k, o]) => c.rect(x + 4, 3, 2, 3, P.oro).suave(x, 5, 10, 18, 3, k).rect(x + 4, 7, 1, 15, o).rect(x, 21, 10, 1, o)); }, false),
  banco_zapatos: make(38, 24, (c) => { c.suave(1, 3, 36, 7, 2, P.maderaC).rect(3, 10, 32, 12, P.maderaO); [[6, P.rojo], [16, P.azulO], [26, P.oroO]].forEach(([x, k]) => c.suave(x, 14, 7, 6, 2, k).rect(x, 19, 8, 2, P.linea)); }),
  puerta_izquierda: make(16, 40, (c) => c.rect(1, 1, 13, 37, P.maderaO).rect(2, 2, 11, 34, P.madera).rect(4, 5, 7, 12, P.maderaC).rect(4, 20, 7, 13, P.maderaC).rect(11, 18, 2, 2, P.oro)),
  puerta_derecha: make(16, 40, (c) => c.rect(2, 1, 13, 37, P.maderaO).rect(3, 2, 11, 34, P.madera).rect(5, 5, 7, 12, P.maderaC).rect(5, 20, 7, 13, P.maderaC).rect(3, 18, 2, 2, P.oro)),
  ventana_luz: make(28, 24, (c) => c.rect(1, 1, 26, 19, P.maderaO).rect(3, 3, 22, 15, P.oro).rect(3, 3, 22, 7, LUZ).rect(13, 3, 2, 15, P.maderaO).rect(3, 9, 22, 2, P.maderaO).suave(0, 19, 28, 4, 1, P.blanco), false),

  // — Cabaña y jardín —
  chimenea_piedra: make(56, 58, (c) => {
    const r = azar(3);
    c.rect(18, 1, 20, 26, PIEDRA[1]).rect(5, 24, 46, 33, PIEDRA[1]);
    for (let y = 2; y < 56; y += 6) for (let x = (y % 12 ? 6 : 3); x < 50; x += 9) if (y > 24 || (x > 17 && x < 31)) c.suave(x, y, 8, 5, 2, PIEDRA[r() > 0.5 ? 0 : 2]);
    c.suave(16, 0, 24, 5, 2, P.blanco).suave(1, 22, 54, 6, 2, P.maderaO).suave(1, 21, 54, 5, 2, P.madera).suave(15, 34, 26, 23, 6, P.linea).rect(15, 45, 26, 12, P.linea).rect(19, 52, 18, 3, P.maderaO);
    llama(c, 27.5, 47);
    c.rect(8, 15, 3, 6, P.rojo).rect(9, 12, 1, 3, P.oro).suave(43, 14, 6, 7, 2, P.azulC);
  }),
  lenera: make(66, 50, (c) => {
    c.rect(4, 14, 4, 35, P.maderaO).rect(58, 14, 4, 35, P.maderaO).rect(8, 18, 50, 29, '#4a2c1e');
    for (let f = 0; f < 4; f++) for (let i = 0; i < 7 - (f % 2); i++) c.ellipse(12.5 + i * 7 + (f % 2) * 3.5, 42 - f * 6, 3.2, 3, P.maderaC).ellipse(12.5 + i * 7 + (f % 2) * 3.5, 42 - f * 6, 1.8, 1.6, '#e2b07a');
    c.rect(4, 45, 58, 3, P.madera).suave(1, 9, 64, 9, 3, P.madera).suave(1, 2, 64, 13, 6, P.blanco).suave(4, 12, 57, 3, 1, P.nieveO);
  }),
  fuente: make(88, 92, (c) => {
    c.ellipse(43.5, 72, 42.5, 19, PIEDRA[1]).ellipse(43.5, 66, 42.5, 19, PIEDRA[2]).ellipse(43.5, 66, 36, 14.5, '#4f93b0').ellipse(43.5, 68, 34, 12.5, P.hielo);
    for (const [x, y, rx] of [[24, 68, 7], [62, 66, 8], [45, 76, 9]]) c.ellipse(x, y, rx, 2, P.hieloC);
    c.rect(38, 36, 12, 32, PIEDRA[0]).rect(38, 36, 3, 32, PIEDRA[2]).ellipse(43.5, 68, 9, 3.5, PIEDRA[1]);
    c.ellipse(43.5, 41, 25, 9, PIEDRA[1]).ellipse(43.5, 38, 25, 8.5, PIEDRA[2]).ellipse(43.5, 38, 21, 6, P.hielo);
    c.rect(40, 16, 8, 20, PIEDRA[0]).ellipse(43.5, 20, 13, 5, PIEDRA[1]).ellipse(43.5, 18, 13, 4.5, PIEDRA[2]).ellipse(43.5, 18, 10, 3, P.hieloC);
    c.rect(42, 4, 4, 13, P.hieloC).ellipse(43.5, 6, 5, 4, P.hieloC).ellipse(43.5, 5, 2.5, 2.5, P.blanco);
    for (const [x, y, h] of [[20, 43, 8], [26, 46, 12], [34, 47, 7], [52, 47, 11], [60, 46, 9], [67, 43, 7], [32, 21, 7], [38, 23, 5], [50, 23, 8], [55, 21, 5]]) c.rect(x, y, 2, h, P.hieloC).rect(x, y + h, 1, 2, P.blanco);
    c.ellipse(16, 56, 9, 3, P.blanco).ellipse(70, 80, 8, 3, P.blanco).ellipse(60, 33, 6, 2, P.blanco);
  }),
  escalerilla: make(24, 34, (c) => { for (const x of [3, 18]) c.suave(x, 2, 3, 30, 1, P.grisC).rect(x + 2, 4, 1, 27, P.grisO); for (const y of [13, 20, 27]) c.rect(6, y, 12, 2, P.gris); }),
  porton: make(96, 76, (c) => {
    const h = '#4a4d63';
    for (let i = 0; i < 44; i++) {
      const y = 26 - Math.round(Math.sin((i / 43) * Math.PI / 2) * 22);
      for (const x of [4 + i, 91 - i]) c.rect(x, y, 1, 3, h).rect(x, y + 9, 1, 2, h);
    }
    for (let x = 5; x < 92; x += 6) { const d = Math.min(x, 95 - x); const y = 26 - Math.round(Math.sin(Math.min(1, d / 47) * Math.PI / 2) * 22); c.rect(x, y, 2, 72 - y, h); }
    c.rect(4, 50, 88, 2, h).rect(4, 70, 88, 3, h).rect(46, 4, 4, 69, h);
    for (const x of [30, 66]) for (let t = 0; t < 6.3; t += 0.1) c.px(x + Math.cos(t) * 7, 40 + Math.sin(t) * 7, '#7b7f99').px(x + Math.cos(t) * 3, 40 + Math.sin(t) * 3, '#7b7f99');
    c.ellipse(47.5, 46, 5, 6, h).ellipse(47.5, 46, 2, 2.5, P.oro).ellipse(47.5, 4, 3, 2, P.blanco);
  }),
  seto: make(58, 28, (c) => { copaNevada(c, 14, 18, 13, 8.5); copaNevada(c, 43, 18, 13, 8.5); copaNevada(c, 28.5, 18, 16, 9); c.suave(2, 3, 54, 13, 6, P.blanco).ellipse(12, 15, 7, 3, P.blanco).ellipse(30, 16, 8, 3, P.blanco).ellipse(47, 15, 6, 3, P.blanco).rect(8, 13, 16, 1, P.nieveO).rect(30, 14, 14, 1, P.nieveO); }),
  abeto_grande: make(64, 96, (c) => {
    c.rect(27, 78, 10, 16, P.maderaO).rect(28, 78, 3, 16, P.madera);
    copa(c, 31.5, 2, [[11, 18], [17, 21], [23, 23], [28, 25], [30, 19]]);
  }),
  arbol_pelado: make(40, 50, (c) => {
    const rama = (x, y, ang, largo, g) => {
      if (largo < 4) return;
      let [a, b] = [x, y];
      for (let i = 0; i < largo; i++) { a += Math.cos(ang); b += Math.sin(ang); c.rect(a, b, g, 1, '#6b4634').px(a, b, '#8a5f47'); }
      rama(a, b, ang - 0.5, largo * 0.66, Math.max(1, g - 1)); rama(a, b, ang + 0.55, largo * 0.62, Math.max(1, g - 1));
    };
    rama(18, 47, -1.55, 16, 3);
    c.ellipse(19, 47.5, 6, 1.5, P.blanco);
  }, false),
  tocon: make(26, 20, (c) => c.rect(4, 8, 18, 10, P.maderaO).ellipse(12.5, 17, 11, 2, P.maderaO).ellipse(12.5, 8, 9, 4, P.maderaC).ellipse(12.5, 5, 9.5, 4, P.blanco)),
  ramas: make(18, 14, (c) => { for (const [dx, dy] of [[-6, -9], [-3, -11], [0, -12], [4, -10], [7, -7]]) for (let t = 0; t <= 1; t += 0.06) c.px(8 + dx * t, 13 + dy * t, t > 0.6 ? '#c08a57' : '#96643a'); }, false),
  /** Redondas y muy juntas: no son de persona ni de perro. */
  huellas: make(34, 22, (c) => { for (const [x, y] of [[4, 17], [10, 11], [16, 14], [22, 7], [28, 9], [30, 2]]) c.ellipse(x, y, 2.5, 1.8, '#c3d2e6').ellipse(x, y + 0.6, 1.5, 0.8, '#adc0da'); }, false),
});
