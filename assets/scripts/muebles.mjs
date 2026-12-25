/** Muebles y decoración. Cada dibujo se apoya por el centro de su borde inferior. */
import { Lienzo, azar } from './lienzo.mjs';
import { P } from './paleta.mjs';

export const make = (w, h, draw, outline = true) => {
  const c = new Lienzo(w, h);
  draw(c);
  return outline ? c.outline(P.linea) : c;
};
/** Mueble de madera: tapa clara y frente. */
export const caja = (c, x, y, w, h, tapa, [top, front, dark] = [P.maderaC, P.madera, P.maderaO]) =>
  c.rect(x, y, w, tapa, top).rect(x, y + tapa, w, h - tapa, front).rect(x, y + h - 1, w, 1, dark);

export const cama = (w, manta, mantaO, dibujo, almohadas) => make(w, 46, (c) => {
  c.suave(1, 1, w - 2, 20, 7, P.madera).suave(3, 2, w - 6, 16, 6, P.maderaC).suave(3, 4, w - 6, 16, 6, P.madera);
  c.suave(1, 9, w - 2, 36, 4, P.maderaO).suave(1, 9, w - 2, 32, 4, P.blanco);
  const aw = (w - 4) / almohadas;
  for (let i = 0; i < almohadas; i++) c.suave(3 + i * aw, 10, aw - 2, 8, 3, P.nieveO).suave(3 + i * aw, 9, aw - 2, 7, 3, P.blanco);
  c.suave(1, 19, w - 2, 23, 4, mantaO).suave(1, 19, w - 2, 20, 4, manta);
  for (let x = 1; x < w - 1; x++) c.rect(x, 18, 1, 3 + (Math.sin(x / 3) > 0 ? 1 : 0), P.blanco);
  for (let y = 25; y < 36; y += 5) for (let x = 4 + (y % 2) * 3; x < w - 4; x += 7) c.rect(x, y, 2, 2, dibujo);
});

/** Copa de abeto: faldas curvas de ancho y alto dados, con nieve en las puntas. */
export const copa = (c, cx, top, faldas) => {
  let y = top;
  const pisos = faldas.map(([r, h], i) => { const p = { r, h, y }; y += h - (i ? 5 : 4); return p; });
  for (const { r, h, y: y0 } of pisos.reverse()) {
    for (let j = 0; j < h; j++) {
      const half = r * Math.pow((j + 1) / h, 0.8);
      const borde = j === h - 1 ? 0.82 : 1;
      for (let x = Math.round(cx - half * borde); x <= Math.round(cx + half * borde); x++) {
        const t = (x - cx) / r;
        c.px(x, y0 + j, j > h - 4 ? P.verdeO : t < -0.25 ? P.verdeC : P.verde);
        if (j < h * 0.45 && t > -0.75 && (x + j) % 5) c.px(x, y0 + j, P.blanco);
      }
    }
  }
};

const encimera = (draw) => make(16, 26, (c) => {
  c.rect(0, 5, 16, 6, P.grisC).rect(0, 5, 16, 1, P.blanco).rect(0, 11, 16, 14, P.verde).rect(0, 24, 16, 2, P.verdeO);
  draw(c);
}, false);
const puertas = (c) => c.rect(2, 13, 12, 10, P.verdeC).rect(3, 14, 10, 8, P.verde).rect(7, 13, 2, 10, P.verdeO).px(6, 17, P.oro).px(9, 17, P.oro);

export const sofa = (w, color, oscuro, claro, cojines) => make(w, 30, (c) => {
  c.suave(2, 2, w - 4, 20, 7, color).suave(5, 3, w - 10, 3, 1, claro);
  c.suave(3, 18, w - 6, 11, 3, oscuro);
  const cw = (w - 10) / cojines;
  for (let i = 0; i < cojines; i++) c.suave(5 + i * cw, 14, cw, 10, 4, oscuro).suave(5 + i * cw, 13, cw, 9, 4, claro);
  for (const x of [1, w - 8]) c.suave(x, 11, 7, 18, 3, color).suave(x + 1, 11, 5, 4, 2, claro);
});

export function muebles() {
  const r = azar(11);
  return {
    alfombra_estrella: make(48, 32, (c) => {
      c.ellipse(23.5, 15.5, 23, 15, P.azulO).ellipse(23.5, 15.5, 21, 13, P.azul);
      c.sprite(16, 8, ['.......##.......', '......####......', '......####......', '################', '.##############.', '...##########...', '....########....', '....########....', '...####..####...', '..###......###..', '..#..........#..'], { '#': P.oro });
    }, false),
    alfombra_roja: make(88, 46, (c) => {
      c.ellipse(43.5, 22.5, 43, 22.5, P.crema).ellipse(43.5, 22.5, 41, 20.5, P.rojoO).ellipse(43.5, 22.5, 38, 18, P.rojo);
      c.ellipse(43.5, 22.5, 28, 12, P.verdeO).ellipse(43.5, 22.5, 26, 10.5, P.rojo);
      for (let i = 0; i < 16; i++) c.rect(43 + Math.round(Math.cos(i * Math.PI / 8) * 33), 22 + Math.round(Math.sin(i * Math.PI / 8) * 15), 2, 2, P.oro);
      for (let i = 0; i < 6; i++) for (let d = 0; d < 8; d++) c.rect(43 + Math.round(Math.cos(i * Math.PI / 3) * d * 1.6), 22 + Math.round(Math.sin(i * Math.PI / 3) * d), 2, 1, P.crema);
    }, false),
    alfombra_pasillo: make(150, 22, (c) => {
      c.suave(0, 0, 150, 22, 10, P.azulO).suave(2, 2, 146, 18, 8, P.azul).suave(5, 5, 140, 12, 6, P.azulO).suave(6, 6, 138, 10, 5, P.azul);
      for (let x = 16; x < 140; x += 16) c.sprite(x, 8, ['..#..', '.###.', '#####', '.###.', '..#..'], { '#': (x / 16) % 2 ? P.blanco : P.oro });
    }, false),
    alfombrilla: make(30, 18, (c) => c.ellipse(14.5, 8.5, 14.5, 8.5, P.azulC).ellipse(14.5, 8.5, 12, 6.5, P.hieloC).ellipse(14.5, 8.5, 6, 3, P.azulC), false),
    felpudo: make(34, 12, (c) => {
      c.suave(0, 0, 34, 12, 5, P.verdeO).suave(1, 1, 32, 10, 4, P.verde);
      for (let x = 7; x < 28; x += 8) c.rect(x, 4, 3, 3, P.oro);
    }, false),
    ventana: make(16, 16, (c) => {
      c.rect(1, 1, 14, 12, P.blanco).rect(3, 3, 10, 8, '#35528f').rect(3, 8, 10, 3, P.azulC).rect(7, 3, 2, 8, P.blanco).rect(3, 6, 10, 1, P.blanco);
      c.px(4, 4, P.blanco).px(11, 5, P.blanco).rect(0, 13, 16, 2, P.nieve);
    }, false),
    cuadro: make(16, 16, (c) => c.rect(2, 1, 12, 10, P.oroO).rect(3, 2, 10, 8, P.azulC).rect(3, 7, 10, 3, P.blanco).rect(6, 4, 4, 4, P.verde).px(7, 3, P.verde).px(8, 3, P.verde), false),
    espejo: make(16, 16, (c) => c.round(3, 0, 10, 12, P.oro).round(4, 1, 8, 10, P.hieloC).rect(6, 3, 1, 4, P.blanco).rect(8, 2, 1, 3, P.blanco), false),
    calcetines: make(48, 16, (c) => {
      for (let x = 0; x < 48; x++) c.px(x, 2 + Math.round(Math.sin((x / 47) * Math.PI) * 2), x % 4 === 0 ? P.oro : P.verde);
      [[6, P.rojo], [20, P.verde], [34, P.rojo]].forEach(([x, k]) => c.rect(x, 4, 6, 3, P.blanco).rect(x, 7, 5, 6, k).rect(x, 11, 8, 3, k).rect(x + 6, 11, 2, 3, P.oro));
    }, false),
    corona: make(16, 16, (c) => {
      c.ellipse(7.5, 7.5, 6, 6, P.verdeO).ellipse(7.5, 7.5, 5, 5, P.verde).ellipse(7.5, 7.5, 2, 2, '#b4554a');
      for (const [x, y] of [[3, 5], [11, 5], [4, 10], [11, 10], [7, 2]]) c.px(x, y, P.oro);
      c.rect(5, 12, 5, 2, P.rojo).px(5, 14, P.rojo).px(9, 14, P.rojo);
    }, false),
    herramientas: make(32, 16, (c) => {
      c.rect(1, 4, 30, 1, P.maderaC);
      c.rect(5, 5, 2, 8, P.oroO).rect(3, 4, 6, 3, P.gris).rect(14, 5, 5, 3, P.rojo).rect(15, 8, 3, 6, P.gris).rect(25, 5, 1, 7, P.maderaC).rect(23, 10, 5, 4, P.grisC);
    }, false),
    cama_roja: cama(34, P.rojo, P.rojoO, P.oro, 1),
    cama_verde: cama(34, P.verde, P.verdeO, P.rojoC, 1),
    cama_doble: cama(50, P.azul, P.azulO, P.blanco, 2),
    cama_abuelos: cama(50, P.morado, P.moradoO, P.oro, 2),
    juguetes: make(34, 28, (c) => {
      c.suave(1, 11, 32, 16, 4, P.rojoO).suave(1, 11, 32, 14, 4, P.rojo).suave(3, 12, 28, 6, 3, P.linea);
      c.ellipse(9, 10, 5, 5, P.oro).ellipse(9, 10, 2.5, 2.5, P.azul).suave(15, 5, 7, 11, 2, P.azul).rect(16, 7, 5, 2, P.blanco);
      c.ellipse(27, 8, 3.5, 3.5, P.madera).ellipse(27, 14, 4, 3, P.madera).ellipse(24, 5, 1, 1, P.madera).ellipse(30, 5, 1, 1, P.madera).px(26, 8, P.linea).px(28, 8, P.linea);
      c.suave(12, 20, 10, 4, 1, P.oro);
    }),
    armario: make(32, 38, (c) => {
      caja(c, 1, 1, 30, 36, 4);
      c.rect(3, 7, 12, 26, P.maderaC).rect(17, 7, 12, 26, P.maderaC).rect(5, 9, 8, 22, P.madera).rect(19, 9, 8, 22, P.madera).rect(13, 19, 1, 3, P.oro).rect(18, 19, 1, 3, P.oro);
    }),
    mesilla: make(16, 28, (c) => {
      caja(c, 2, 14, 12, 13, 4);
      c.rect(4, 20, 8, 4, P.maderaC).px(8, 22, P.oro).rect(7, 10, 2, 5, P.oroO).rect(4, 4, 8, 6, P.oro).rect(5, 3, 6, 1, P.oro).rect(5, 5, 2, 4, '#ffe9a8');
    }),
    planta: make(16, 30, (c) => {
      c.rect(4, 20, 8, 8, P.rojoC).rect(3, 19, 10, 2, P.rojo).rect(5, 27, 6, 1, P.rojoO);
      for (const [x, y] of [[8, 13], [4, 12], [12, 12], [6, 7], [10, 7], [8, 4]]) c.ellipse(x, y, 3, 3, P.verde).px(x - 1, y - 1, P.verdeC);
      for (const [x, y] of [[5, 10], [10, 11], [8, 6]]) c.rect(x, y, 2, 2, P.rojo);
      c.rect(7, 16, 2, 3, P.verdeO);
    }),
    sillon: sofa(28, P.oroO, '#95601f', P.oro, 1),
    sofa: sofa(58, P.verde, P.verdeO, P.verdeC, 2),
    banera: make(46, 30, (c) => {
      c.suave(1, 7, 44, 22, 10, P.nieveO).suave(1, 5, 44, 20, 9, P.blanco).suave(4, 8, 38, 12, 6, P.hieloO);
      for (const [x, y, r] of [[13, 10, 4], [19, 8, 3], [25, 10, 4], [32, 9, 3], [37, 12, 3]]) c.ellipse(x, y, r, r - 1, P.blanco);
      c.ellipse(25, 5, 3, 3, P.oro).rect(27, 5, 3, 1, P.rojoC).px(26, 4, P.linea).rect(5, 1, 2, 7, P.gris).rect(5, 1, 6, 2, P.gris);
    }),
    lavabo: make(16, 26, (c) => c.round(1, 9, 14, 8, P.blanco).round(3, 10, 10, 5, P.hieloO).rect(7, 6, 2, 5, P.gris).rect(5, 17, 6, 8, P.nieveO)),
    vater: make(16, 26, (c) => c.round(3, 3, 10, 10, P.blanco).rect(10, 5, 2, 1, P.gris).round(2, 12, 12, 9, P.blanco).round(4, 13, 8, 5, P.hieloO).rect(5, 21, 6, 4, P.nieveO)),
    consola: make(32, 28, (c) => {
      c.rect(1, 12, 30, 4, P.maderaC).rect(2, 16, 28, 4, P.madera).rect(2, 20, 3, 7, P.maderaO).rect(27, 20, 3, 7, P.maderaO).rect(9, 17, 5, 2, P.maderaC).rect(18, 17, 5, 2, P.maderaC);
      c.rect(5, 6, 3, 7, P.blanco).rect(6, 3, 1, 3, P.oro).round(13, 7, 7, 6, P.azulC).rect(15, 9, 3, 3, P.blanco).ellipse(26, 9, 2, 3, P.rojo);
    }),
    reloj: make(16, 40, (c) => {
      caja(c, 2, 2, 12, 37, 3);
      c.ellipse(7.5, 10, 4, 4, P.blanco).rect(7, 7, 1, 4, P.linea).rect(7, 10, 3, 1, P.linea).rect(5, 17, 6, 16, P.maderaO).rect(7, 18, 1, 9, P.oroO).ellipse(7.5, 28, 2, 2, P.oro);
    }),
    estanteria: make(32, 38, (c) => {
      caja(c, 1, 1, 30, 36, 3);
      const lomos = [P.rojo, P.azul, P.oro, P.verde, P.morado, P.rojoC];
      for (const y of [6, 16, 26]) {
        c.rect(3, y, 26, 8, P.maderaO);
        for (let x = 4; x < 27; x += 3) { const h = 5 + Math.floor(r() * 3); if (r() > 0.12) c.rect(x, y + 8 - h, 2, h, lomos[Math.floor(r() * 6)]); }
      }
    }),
    chimenea: make(48, 34, (c) => {
      c.rect(3, 6, 42, 27, '#a8564c');
      for (let y = 9; y < 33; y += 4) { c.rect(3, y, 42, 1, '#84403c'); for (let x = 5 + (y % 8); x < 45; x += 8) c.rect(x, y - 3, 1, 3, '#84403c'); }
      c.rect(1, 3, 46, 5, P.blanco).rect(1, 7, 46, 1, P.nieveO).rect(13, 14, 22, 19, P.linea).rect(12, 13, 24, 2, P.grisC);
      c.rect(16, 29, 16, 3, P.maderaO).ellipse(23.5, 25, 6, 5, P.rojo).ellipse(23.5, 26, 4, 4, '#f08a3c').ellipse(23.5, 28, 2, 3, P.oro).rect(20, 18, 1, 3, P.rojo).rect(26, 17, 1, 4, '#f08a3c');
      c.rect(6, 0, 2, 3, P.rojo).rect(40, 0, 2, 3, P.rojo).rect(20, 1, 8, 2, P.verde);
    }),
    arbol: make(48, 66, (c) => {
      c.rect(21, 53, 6, 6, P.maderaO).suave(14, 55, 20, 10, 4, P.rojoO).suave(14, 55, 20, 7, 3, P.rojo);
      copa(c, 23.5, 7, [[9, 13], [14, 16], [19, 17], [22, 18]]);
      for (let i = 3; i < c.data.length; i += 4) if (c.data[i] && c.data[i - 3] === 0xfb && c.data[i - 1] === 0xef) c.data.set([0x2f, 0x8a, 0x4e], i - 3);
      c.sprite(18, 1, ['.....##.....', '.....##.....', '############', '.##########.', '...######...', '...##..##...'], { '#': P.oro });
      for (const [y, r] of [[21, 9], [32, 13], [44, 18]]) for (let x = -r; x <= r; x++) c.px(23.5 + x, y + Math.round(3 * (1 - (x / r) ** 2)), P.oro);
      const bolas = [P.rojo, P.azulC, P.rojoC, P.morado];
      [[21, 15], [27, 18], [17, 25], [30, 27], [23, 29], [13, 36], [34, 37], [21, 38], [28, 41], [8, 48], [16, 50], [38, 49], [31, 50], [24, 49]].forEach(([x, y], i) => c.ellipse(x, y, 1.5, 1.5, bolas[i % 4]).px(x - 1, y - 1, P.blanco));
    }),
    perchero: make(16, 38, (c) => {
      c.rect(7, 2, 2, 34, P.madera).rect(4, 35, 8, 2, P.maderaO).rect(3, 5, 10, 1, P.madera);
      c.round(1, 7, 7, 15, P.rojo).round(8, 7, 7, 13, P.azul).rect(1, 20, 7, 1, P.rojoO).rect(10, 3, 5, 3, P.oro);
    }),
    nevera: make(18, 40, (c) => c.suave(1, 1, 16, 38, 5, P.gris).suave(1, 1, 16, 36, 5, P.blanco).rect(1, 15, 16, 1, P.gris).rect(13, 7, 1, 5, P.gris).rect(13, 18, 1, 7, P.gris).ellipse(6, 8, 2, 2, P.oro).rect(4, 20, 4, 4, P.rojo).rect(5, 21, 2, 2, P.blanco)),
    encimera: encimera((c) => { puertas(c); c.round(4, 1, 7, 6, P.rojo).rect(4, 2, 7, 1, P.blanco); }),
    horno: encimera((c) => c.rect(0, 11, 16, 14, P.grisC).rect(2, 15, 12, 8, P.carbon).rect(4, 17, 8, 4, '#f08a3c').rect(2, 12, 2, 2, P.rojo).rect(12, 12, 2, 2, P.rojo).rect(1, 6, 14, 4, P.carbon).round(3, 1, 9, 7, P.azul).rect(3, 2, 9, 1, P.azulC)),
    fregadero: encimera((c) => { puertas(c); c.rect(2, 6, 12, 4, P.gris).rect(3, 7, 10, 3, P.hieloO).rect(7, 2, 2, 5, P.grisO).rect(7, 2, 4, 1, P.grisO); }),
    alacena: make(32, 38, (c) => {
      caja(c, 1, 1, 30, 36, 3, [P.verdeC, P.verde, P.verdeO]);
      c.rect(3, 6, 26, 14, P.verdeO).rect(3, 12, 26, 1, P.verdeC);
      [[5, 7, P.rojo], [11, 7, P.blanco], [17, 7, P.oro], [23, 7, P.azulC], [6, 14, P.blanco], [13, 14, P.oro], [21, 14, P.rojoC]].forEach(([x, y, k]) => c.rect(x, y, 4, 5, k));
      c.rect(4, 23, 11, 11, P.verdeC).rect(17, 23, 11, 11, P.verdeC).rect(13, 28, 1, 2, P.oro).rect(18, 28, 1, 2, P.oro);
    }),
    mesa_cocina: make(46, 36, (c) => {
      c.rect(20, 22, 6, 11, P.maderaO).ellipse(22.5, 32, 9, 2.5, P.maderaO);
      c.ellipse(22.5, 14, 21.5, 12, P.madera).ellipse(22.5, 11.5, 21.5, 10.5, P.maderaC).ellipse(22.5, 11.5, 18, 8, '#d79c64').ellipse(22.5, 11.5, 16.5, 7, P.maderaC);
      c.ellipse(10, 10, 4.5, 3, P.blanco).ellipse(9.5, 9.5, 2, 1, P.nieveO).suave(33, 3, 7, 9, 2, P.rojo).rect(33, 5, 7, 1, P.blanco).ellipse(22.5, 13, 7, 4, P.grisC).ellipse(22.5, 12.5, 5.5, 3, P.blanco);
    }),
    mesa_comedor: make(82, 48, (c) => {
      for (const x of [17, 60]) c.rect(x, 34, 4, 12, P.maderaO);
      c.ellipse(40.5, 24, 39.5, 17, P.grisC);
      for (let x = 1; x < 81; x++) if (Math.floor(x / 4) % 2) c.rect(x, 24, 1, Math.round(17 * Math.sqrt(Math.max(0, 1 - ((x - 40.5) / 39.5) ** 2))) + 2, P.nieveO);
      c.ellipse(40.5, 19, 39.5, 17, P.blanco);
      for (let y = 2; y < 36; y++) c.rect(34, y, 14, 1, P.rojo);
      c.rect(34, 36, 14, 4, P.rojoO).rect(36, 2, 1, 34, P.rojoC).rect(45, 2, 1, 34, P.rojoC);
      for (const [x, y] of [[14, 13], [14, 25], [26, 8], [26, 30], [56, 8], [56, 30], [68, 13], [68, 25]]) c.ellipse(x, y, 4.5, 3, P.grisC).ellipse(x, y, 3, 2, P.verdeC);
      c.ellipse(40.5, 17, 9, 5, P.oroO).ellipse(40.5, 14, 6.5, 5, P.madera).ellipse(39, 12, 3, 2, P.maderaC).ellipse(33, 15, 2, 2, P.maderaC).ellipse(48, 15, 2, 2, P.maderaC);
      c.rect(39, 26, 3, 6, P.blanco).rect(40, 23, 1, 3, P.oro);
    }),
    silla: make(18, 28, (c) => c.rect(3, 20, 2, 7, P.maderaO).rect(13, 20, 2, 7, P.maderaO).suave(2, 1, 14, 17, 6, P.madera).suave(4, 3, 10, 12, 4, P.maderaC).suave(2, 14, 14, 8, 3, P.rojoO).suave(2, 13, 14, 7, 3, P.rojo)),
    aparador: make(32, 30, (c) => {
      caja(c, 1, 10, 30, 19, 5);
      for (const x of [3, 12, 21]) c.rect(x, 17, 8, 9, P.maderaC).px(x + 4, 21, P.oro);
      c.round(5, 5, 7, 8, P.azulC).rect(18, 4, 9, 8, P.oro).rect(20, 6, 5, 4, P.blanco);
    }),
    lampara: make(16, 40, (c) => c.rect(7, 14, 2, 22, P.oroO).rect(4, 36, 8, 2, P.oroO).rect(3, 4, 10, 10, P.oro).rect(4, 2, 8, 2, P.oro).rect(4, 5, 3, 8, '#ffe9a8')),
    abeto: make(32, 52, (c) => {
      c.rect(13, 38, 6, 13, P.maderaO);
      copa(c, 15.5, 3, [[7, 11], [10, 13], [13, 14], [15, 14]]);
    }),
    abeto_pequeno: make(22, 34, (c) => {
      c.rect(9, 22, 4, 11, P.maderaO);
      copa(c, 10.5, 2, [[5, 9], [8, 11], [10, 11]]);
    }),
    arbusto: make(24, 20, (c) => {
      c.ellipse(7, 13, 6, 5.5, P.verdeO).ellipse(17, 13, 6, 5.5, P.verdeO).ellipse(12, 10, 7, 7, P.verde).ellipse(6, 11, 4, 3, P.verde);
      c.ellipse(11, 6, 6, 3, P.blanco).ellipse(18, 10, 4, 2, P.blanco).ellipse(5, 10, 3, 1.6, P.blanco);
      for (const [x, y] of [[8, 13], [14, 12], [18, 15], [11, 16]]) c.rect(x, y, 2, 2, P.rojo);
    }),
    piedra: make(22, 16, (c) => c.ellipse(10.5, 9.5, 9.5, 5.5, P.grisO).ellipse(9.5, 8, 8, 5, P.gris).ellipse(9, 5, 6.5, 3, P.blanco)),
    muneco_nieve: make(16, 34, (c) => {
      c.ellipse(7.5, 25, 6.5, 6.5, P.blanco).ellipse(7.5, 14, 4.8, 4.8, P.blanco).rect(4, 28, 8, 2, P.nieveO);
      c.rect(3, 9, 10, 1, P.carbon).rect(5, 3, 6, 6, P.carbon).rect(5, 7, 6, 1, P.rojo).px(6, 13, P.linea).px(9, 13, P.linea).rect(8, 15, 4, 1, '#f08a3c');
      c.rect(4, 18, 8, 2, P.rojo).rect(9, 20, 2, 4, P.rojo).px(7, 23, P.linea).px(7, 26, P.linea);
    }),
    banco: make(38, 28, (c) => c.rect(5, 20, 3, 7, P.maderaO).rect(30, 20, 3, 7, P.maderaO).suave(2, 5, 34, 5, 2, P.madera).suave(2, 11, 34, 4, 2, P.madera).suave(1, 16, 36, 6, 3, P.maderaC).suave(2, 2, 34, 5, 2, P.blanco).suave(9, 15, 15, 3, 1, P.blanco)),
    farola: make(16, 46, (c) => c.rect(7, 14, 2, 28, P.carbon).rect(5, 42, 6, 2, P.carbon).rect(4, 5, 8, 9, P.oro).rect(5, 6, 3, 7, '#ffe9a8').rect(3, 3, 10, 2, P.carbon).rect(4, 1, 8, 2, P.blanco).rect(5, 18, 6, 2, P.rojo).rect(4, 20, 2, 3, P.rojo).rect(10, 20, 2, 3, P.rojo)),
    trineo: make(32, 22, (c) => c.rect(2, 18, 27, 2, P.oroO).rect(28, 13, 2, 6, P.oroO).rect(6, 13, 2, 5, P.maderaO).rect(22, 13, 2, 5, P.maderaO).rect(3, 6, 23, 8, P.rojo).rect(3, 6, 23, 2, P.rojoC).rect(3, 10, 23, 1, P.rojoO)),
    banco_trabajo: make(32, 28, (c) => {
      c.rect(1, 9, 30, 7, P.maderaC).rect(1, 16, 30, 3, P.madera).rect(3, 19, 3, 8, P.maderaO).rect(26, 19, 3, 8, P.maderaO).rect(3, 22, 26, 2, P.madera);
      c.rect(5, 6, 8, 6, P.rojo).rect(7, 4, 4, 2, P.gris).rect(18, 11, 9, 2, P.grisC).rect(16, 10, 3, 4, P.oroO);
    }),
    cajas: make(32, 36, (c) => {
      const cartones = ['#dcb27c', '#c4965f', '#96693f'];
      caja(c, 1, 18, 15, 17, 5, cartones); caja(c, 16, 20, 15, 15, 5, cartones); caja(c, 7, 4, 14, 15, 5, cartones);
      c.rect(7, 18, 3, 17, P.crema).rect(22, 20, 3, 15, P.crema).rect(13, 4, 3, 15, P.crema);
    }),
    barril: make(16, 26, (c) => c.round(2, 4, 12, 21, P.madera).ellipse(7.5, 6, 5, 2, P.maderaO).rect(2, 10, 12, 2, P.gris).rect(2, 19, 12, 2, P.gris).rect(5, 12, 1, 7, P.maderaO).rect(10, 12, 1, 7, P.maderaO)),
  };
}

export const objetos = () => ({
  galleta: make(16, 16, (c) => {
    const m = '#c9803f';
    c.ellipse(7.5, 4.5, 3, 3, m).rect(3, 7, 10, 3, m).rect(5, 7, 6, 5, m).rect(4, 11, 3, 3, m).rect(9, 11, 3, 2, m);
    c.px(6, 4, P.linea).px(9, 4, P.linea).rect(7, 6, 2, 1, P.blanco).px(3, 8, P.blanco).px(12, 8, P.blanco).px(7, 8, P.rojo).px(7, 10, P.verde).rect(4, 12, 3, 1, P.blanco);
  }),
});

export const efectos = () => ({
  sombra: (() => {
    const c = new Lienzo(20, 8);
    c.ellipse(9.5, 3.5, 9.5, 3.5, P.linea);
    for (let i = 3; i < c.data.length; i += 4) if (c.data[i]) c.data[i] = 70;
    return c;
  })(),
  marca: make(16, 10, (c) => c.ellipse(7.5, 4.5, 6, 3.5, P.oro).ellipse(7.5, 4.5, 4, 2, P.blanco)),
  globo: make(13, 13, (c) => c.round(1, 1, 11, 8, P.blanco).rect(5, 9, 3, 1, P.blanco).px(6, 10, P.blanco).rect(3, 4, 2, 2, P.rojo).rect(6, 4, 1, 2, P.rojo).rect(8, 4, 2, 2, P.rojo)),
  brillo: make(9, 9, (c) => c.rect(4, 0, 1, 9, P.blanco).rect(0, 4, 9, 1, P.blanco).rect(3, 3, 3, 3, '#ffe9a8'), false),
});
