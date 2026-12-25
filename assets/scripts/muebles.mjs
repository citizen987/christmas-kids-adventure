/**
 * Muebles y decoración. Cada dibujo mide de ancho sus casillas × 16 y puede ser
 * más alto que ellas: se apoya por abajo y sobresale por arriba.
 */
import { Lienzo, azar } from './lienzo.mjs';
import { P } from './paleta.mjs';

const make = (w, h, draw, outline = true) => {
  const c = new Lienzo(w, h);
  draw(c);
  return outline ? c.outline(P.linea) : c;
};
/** Mueble de madera: tapa clara y frente. */
const caja = (c, x, y, w, h, tapa, [top, front, dark] = [P.maderaC, P.madera, P.maderaO]) =>
  c.rect(x, y, w, tapa, top).rect(x, y + tapa, w, h - tapa, front).rect(x, y + h - 1, w, 1, dark);

const cama = (w, manta, mantaO, dibujo, almohadas) => make(w, 40, (c) => {
  c.rect(1, 1, w - 2, 12, P.madera).rect(1, 1, w - 2, 2, P.maderaC);
  c.rect(1, 9, w - 2, 28, P.blanco).rect(1, 35, w - 2, 4, P.maderaO);
  const aw = (w - 4) / almohadas;
  for (let i = 0; i < almohadas; i++) c.round(3 + i * aw, 9, aw - 2, 7, P.nieveO).round(3 + i * aw, 8, aw - 2, 7, P.blanco);
  c.rect(1, 18, w - 2, 18, manta).rect(1, 18, w - 2, 3, P.blanco).rect(1, 33, w - 2, 3, mantaO);
  for (let y = 23; y < 32; y += 5) for (let x = 4 + (y % 2) * 3; x < w - 4; x += 7) c.rect(x, y, 2, 2, dibujo);
});

const encimera = (draw) => make(16, 26, (c) => {
  c.rect(0, 5, 16, 6, P.grisC).rect(0, 5, 16, 1, P.blanco).rect(0, 11, 16, 14, P.verde).rect(0, 24, 16, 2, P.verdeO);
  draw(c);
}, false);
const puertas = (c) => c.rect(2, 13, 12, 10, P.verdeC).rect(3, 14, 10, 8, P.verde).rect(7, 13, 2, 10, P.verdeO).px(6, 17, P.oro).px(9, 17, P.oro);

const abeto = (c, cx, top, filas, ancho) => {
  for (let f = 0; f < filas; f++) {
    for (let y = 0; y < 9; y++) {
      const half = ((y + 2 + f * 3) / (filas * 3 + 8)) * ancho;
      c.rect(Math.round(cx - half), top + f * 7 + y, Math.round(half * 2), 1, y > 6 ? P.verdeO : P.verde);
      c.rect(Math.round(cx - half) + 1, top + f * 7 + y, Math.max(1, Math.round(half * 0.5)), 1, y > 6 ? P.verde : P.verdeC);
    }
  }
};

const sofa = (w, color, oscuro, claro) => make(w, 26, (c) => {
  c.round(1, 3, w - 2, 13, color).rect(3, 3, w - 6, 1, claro);
  c.rect(3, 13, w - 6, 6, claro).rect(3, 19, w - 6, 5, color).rect(3, 23, w - 6, 1, oscuro);
  c.round(1, 9, 4, 15, color).round(w - 5, 9, 4, 15, color).rect(2, 9, 2, 1, claro).rect(w - 4, 9, 2, 1, claro);
});

export function muebles() {
  const r = azar(11);
  return {
    alfombra_estrella: make(48, 32, (c) => {
      c.ellipse(23.5, 15.5, 23, 15, P.azulO).ellipse(23.5, 15.5, 21, 13, P.azul);
      c.sprite(16, 8, ['.......##.......', '......####......', '......####......', '################', '.##############.', '...##########...', '....########....', '....########....', '...####..####...', '..###......###..', '..#..........#..'], { '#': P.oro });
    }, false),
    alfombra_roja: make(64, 32, (c) => {
      c.rect(2, 1, 60, 30, P.rojoO).rect(4, 3, 56, 26, P.rojo).rect(7, 6, 50, 20, P.verdeO).rect(9, 8, 46, 16, P.rojo);
      for (let y = 2; y < 30; y += 2) c.rect(0, y, 2, 1, P.crema).rect(62, y, 2, 1, P.crema);
      for (let x = 14; x < 52; x += 10) c.rect(x, 13, 6, 6, P.crema).rect(x + 2, 11, 2, 10, P.crema).rect(x + 2, 15, 2, 2, P.rojo);
    }, false),
    felpudo: make(32, 16, (c) => {
      c.rect(2, 3, 28, 11, P.verdeO).rect(4, 5, 24, 7, P.verde);
      for (let x = 7; x < 26; x += 6) c.rect(x, 7, 3, 3, P.oro);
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
    cama_roja: cama(32, P.rojo, P.rojoO, P.oro, 1),
    cama_verde: cama(32, P.verde, P.verdeO, P.rojoC, 1),
    cama_doble: cama(48, P.azul, P.azulO, P.blanco, 2),
    cama_abuelos: cama(48, P.morado, P.moradoO, P.oro, 2),
    juguetes: make(32, 26, (c) => {
      caja(c, 1, 11, 30, 14, 5, [P.rojoC, P.rojo, P.rojoO]);
      c.rect(1, 11, 30, 5, P.linea).ellipse(8, 10, 4, 4, P.oro).ellipse(8, 10, 2, 2, P.azul).rect(15, 6, 6, 9, P.azul).rect(16, 7, 4, 2, P.blanco);
      c.ellipse(25, 8, 3, 3, P.madera).ellipse(25, 13, 4, 3, P.madera).px(24, 8, P.linea).px(26, 8, P.linea).rect(13, 19, 6, 3, P.oro);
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
    sillon: sofa(16, P.oroO, '#95601f', P.oro),
    sofa: sofa(48, P.verde, P.verdeO, P.verdeC),
    banera: make(32, 26, (c) => {
      c.round(1, 7, 30, 18, P.blanco).round(3, 9, 26, 8, P.hieloO).rect(1, 20, 30, 1, P.nieveO).rect(3, 5, 2, 5, P.gris).rect(3, 5, 5, 1, P.gris);
      for (const [x, y] of [[12, 9], [17, 7], [21, 9], [25, 8]]) c.ellipse(x, y, 3, 2, P.blanco);
      c.round(15, 3, 6, 5, P.oro).rect(20, 5, 3, 1, P.rojoC).px(18, 4, P.linea);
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
    arbol: make(32, 58, (c) => {
      c.rect(13, 47, 6, 6, P.maderaO).rect(9, 51, 14, 6, P.rojo).rect(9, 51, 14, 1, P.rojoC);
      abeto(c, 16, 8, 5, 15);
      c.sprite(12, 1, ['...##...', '...##...', '########', '.######.', '..####..', '.##..##.'], { '#': P.oro });
      const bolas = [P.rojo, P.oro, P.azulC, P.rojoC];
      [[14, 14], [18, 18], [11, 21], [16, 25], [21, 27], [9, 29], [14, 33], [20, 35], [7, 37], [24, 38], [12, 41], [18, 42], [5, 43], [25, 44]].forEach(([x, y], i) =>
        c.rect(x, y, 3, 3, bolas[i % 4]).px(x, y, P.blanco));
    }),
    television: make(32, 28, (c) => {
      caja(c, 1, 17, 30, 10, 3);
      c.rect(4, 1, 24, 15, P.carbon).rect(6, 3, 20, 11, P.azulO).rect(6, 10, 20, 4, P.blanco).rect(14, 6, 5, 5, P.verdeC).rect(9, 5, 1, 1, P.blanco).rect(22, 4, 1, 1, P.blanco).rect(14, 16, 4, 2, P.carbon);
    }),
    perchero: make(16, 38, (c) => {
      c.rect(7, 2, 2, 34, P.madera).rect(4, 35, 8, 2, P.maderaO).rect(3, 5, 10, 1, P.madera);
      c.round(1, 7, 7, 15, P.rojo).round(8, 7, 7, 13, P.azul).rect(1, 20, 7, 1, P.rojoO).rect(10, 3, 5, 3, P.oro);
    }),
    nevera: make(16, 38, (c) => c.round(1, 1, 14, 36, P.blanco).rect(1, 14, 14, 1, P.gris).rect(11, 7, 1, 5, P.gris).rect(11, 17, 1, 7, P.gris).rect(3, 5, 4, 4, P.oro).rect(4, 18, 3, 3, P.rojo).rect(2, 35, 12, 1, P.gris)),
    encimera: encimera((c) => { puertas(c); c.round(4, 1, 7, 6, P.rojo).rect(4, 2, 7, 1, P.blanco); }),
    horno: encimera((c) => c.rect(0, 11, 16, 14, P.grisC).rect(2, 15, 12, 8, P.carbon).rect(4, 17, 8, 4, '#f08a3c').rect(2, 12, 2, 2, P.rojo).rect(12, 12, 2, 2, P.rojo).rect(1, 6, 14, 4, P.carbon).round(3, 1, 9, 7, P.azul).rect(3, 2, 9, 1, P.azulC)),
    fregadero: encimera((c) => { puertas(c); c.rect(2, 6, 12, 4, P.gris).rect(3, 7, 10, 3, P.hieloO).rect(7, 2, 2, 5, P.grisO).rect(7, 2, 4, 1, P.grisO); }),
    alacena: make(32, 38, (c) => {
      caja(c, 1, 1, 30, 36, 3, [P.verdeC, P.verde, P.verdeO]);
      c.rect(3, 6, 26, 14, P.verdeO).rect(3, 12, 26, 1, P.verdeC);
      [[5, 7, P.rojo], [11, 7, P.blanco], [17, 7, P.oro], [23, 7, P.azulC], [6, 14, P.blanco], [13, 14, P.oro], [21, 14, P.rojoC]].forEach(([x, y, k]) => c.rect(x, y, 4, 5, k));
      c.rect(4, 23, 11, 11, P.verdeC).rect(17, 23, 11, 11, P.verdeC).rect(13, 28, 1, 2, P.oro).rect(18, 28, 1, 2, P.oro);
    }),
    mesa_cocina: make(48, 26, (c) => {
      c.rect(1, 3, 46, 13, P.maderaC).rect(1, 16, 46, 3, P.madera).rect(3, 19, 3, 6, P.maderaO).rect(42, 19, 3, 6, P.maderaO);
      for (let x = 4; x < 44; x += 4) c.rect(x, 6, 2, 1, '#dba56c').rect(x + 2, 12, 2, 1, '#dba56c');
      c.ellipse(8, 8, 4, 3, P.blanco).rect(36, 4, 6, 7, P.rojo).rect(36, 5, 6, 1, P.blanco).ellipse(24, 10, 7, 4, P.blanco);
    }),
    mesa_comedor: make(64, 42, (c) => {
      c.rect(1, 3, 62, 26, P.blanco).rect(1, 29, 62, 5, P.nieveO).rect(4, 34, 3, 7, P.maderaO).rect(57, 34, 3, 7, P.maderaO).rect(26, 3, 12, 31, P.rojo);
      for (const x of [9, 19, 45, 55]) for (const y of [9, 23]) c.ellipse(x, y, 4, 3, P.grisC).ellipse(x, y, 2, 2, P.verdeC);
      c.ellipse(31.5, 15, 7, 5, P.oroO).ellipse(31.5, 13, 5, 4, P.madera).rect(24, 11, 3, 3, P.maderaC).rect(36, 11, 3, 3, P.maderaC);
      c.rect(30, 23, 3, 6, P.blanco).rect(31, 20, 1, 3, P.oro);
    }),
    silla: make(16, 26, (c) => c.rect(3, 3, 10, 12, P.madera).rect(5, 5, 6, 8, P.maderaC).rect(3, 14, 10, 5, P.rojo).rect(3, 19, 2, 6, P.maderaO).rect(11, 19, 2, 6, P.maderaO)),
    aparador: make(32, 30, (c) => {
      caja(c, 1, 10, 30, 19, 5);
      for (const x of [3, 12, 21]) c.rect(x, 17, 8, 9, P.maderaC).px(x + 4, 21, P.oro);
      c.round(5, 5, 7, 8, P.azulC).rect(18, 4, 9, 8, P.oro).rect(20, 6, 5, 4, P.blanco);
    }),
    lampara: make(16, 40, (c) => c.rect(7, 14, 2, 22, P.oroO).rect(4, 36, 8, 2, P.oroO).rect(3, 4, 10, 10, P.oro).rect(4, 2, 8, 2, P.oro).rect(4, 5, 3, 8, '#ffe9a8')),
    abeto: make(16, 40, (c) => {
      c.rect(6, 33, 4, 5, P.maderaO);
      abeto(c, 8, 4, 4, 7);
      for (const [x, y, w] of [[6, 5, 3], [4, 12, 4], [8, 18, 4], [3, 21, 4], [9, 26, 4], [2, 29, 5]]) c.rect(x, y, w, 2, P.blanco);
    }),
    muneco_nieve: make(16, 34, (c) => {
      c.ellipse(7.5, 25, 6.5, 6.5, P.blanco).ellipse(7.5, 14, 4.8, 4.8, P.blanco).rect(4, 28, 8, 2, P.nieveO);
      c.rect(3, 9, 10, 1, P.carbon).rect(5, 3, 6, 6, P.carbon).rect(5, 7, 6, 1, P.rojo).px(6, 13, P.linea).px(9, 13, P.linea).rect(8, 15, 4, 1, '#f08a3c');
      c.rect(4, 18, 8, 2, P.rojo).rect(9, 20, 2, 4, P.rojo).px(7, 23, P.linea).px(7, 26, P.linea);
    }),
    banco: make(32, 26, (c) => c.rect(2, 6, 28, 4, P.madera).rect(2, 11, 28, 3, P.madera).rect(1, 16, 30, 4, P.maderaC).rect(3, 20, 3, 5, P.maderaO).rect(26, 20, 3, 5, P.maderaO).rect(2, 4, 28, 3, P.blanco).rect(8, 15, 12, 2, P.blanco)),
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
    const c = new Lienzo(16, 7);
    c.ellipse(7.5, 3, 7.5, 3, P.linea);
    for (let i = 3; i < c.data.length; i += 4) if (c.data[i]) c.data[i] = 70;
    return c;
  })(),
  marca: make(16, 10, (c) => c.ellipse(7.5, 4.5, 6, 3.5, P.oro).ellipse(7.5, 4.5, 4, 2, P.blanco)),
  globo: make(13, 13, (c) => c.round(1, 1, 11, 8, P.blanco).rect(5, 9, 3, 1, P.blanco).px(6, 10, P.blanco).rect(3, 4, 2, 2, P.rojo).rect(6, 4, 1, 2, P.rojo).rect(8, 4, 2, 2, P.rojo)),
  brillo: make(9, 9, (c) => c.rect(4, 0, 1, 9, P.blanco).rect(0, 4, 9, 1, P.blanco).rect(3, 3, 3, 3, '#ffe9a8'), false),
});
