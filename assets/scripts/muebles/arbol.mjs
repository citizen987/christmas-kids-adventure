/** El árbol de Navidad del salón. Sin regalos debajo: se los han llevado. */
import { ruido } from '../lienzo.mjs';
import { barra, bloque, bola, girar, llevar, retrato, torno } from '../modelo.mjs';
import { animar } from './animado.mjs';
import { M, mezcla } from '../volumen.mjs';

/** Regalo con lazo. `x, y` es el centro de su base. */
const paquete = (papel, cinta, [x, y], [w, f, h], grados) => llevar(girar([
  bloque(papel, [0, 0, 0], [w, f, h], 0.6), bloque(papel, [0, 0, h - 2.4], [w + 1.4, f + 1.4, 3], 0.6, { tono: () => 0.06 }),
  bloque(cinta, [0, 0, 0], [2.4, f + 2, h + 1], 0.4), bloque(cinta, [0, 0, 0], [w + 2, 2.4, h + 1], 0.4),
  ...[-1, 1].map((i) => bola(cinta, [i * 2.4, 0, h + 1.8], [2.4, 1.5, 1.6])),
], grados), [x, y, 0]);

const LUZ = ['#e8a030', '#ffc84a', '#ffe08a', '#ffefb0', '#fff8d8', '#ffffff'];
const BASE = 25;
/** Pisos de ramas, de abajo arriba: altura del borde, alto y radio. */
const PISOS = [[0, 32, 28.5], [16, 29, 24.5], [31, 26, 20], [45, 23, 15.5], [58, 21, 11]].map(([z, h, r]) => [z + BASE, h, r]);
const RAMAS = 13;

/** Un piso: cono de ramas que caen, con las puntas sueltas y alternadas con las del piso de abajo. */
const piso = ([z0, h, radio], k) => ({
  m: M.hoja,
  d: (x, y, z) => {
    const lado = Math.hypot(x, y);
    const punta = Math.abs(Math.sin((Math.atan2(y, x) * RAMAS) / 2 + k * 1.57));
    const t = Math.max(0, Math.min(1, (z - z0) / h));
    const r = radio * (1 - t) ** 0.85 * (0.86 + 0.14 * punta);
    const caida = z0 + 5 * (1 - punta) - z + (radio - lado) * 0.16;
    return Math.max((lado - r) * 0.7, caida * 0.7, z - z0 - h);
  },
  tono: (x, y, z) => {
    const t = (z - z0) / h;
    return (ruido(Math.round(x), Math.round((z - Math.hypot(x, y) * 0.4) / 2), 60 + k) - 0.5) * 0.3 + (t < 0.2 ? 0.1 : 0) - (t > 0.55 ? 0.12 : 0);
  },
});

/** Punto sobre las ramas del piso `k`: ángulo en grados (90 mira a la cámara) y altura de 0 a 1. */
const en = (k, grados, t, fuera = 0) => {
  const [z0, h, radio] = PISOS[k];
  const a = (grados * Math.PI) / 180;
  const r = radio * (1 - t) ** 0.85 * 0.95 + fuera;
  return [Math.cos(a) * r, Math.sin(a) * r, z0 + h * t];
};

/** Las bombillas se modelan de un color que no usa nadie más, uno por grupo, para encontrarlas luego en el dibujo. */
const GRUPOS = ['#fe01f0', '#fe01f1', '#fe01f2', '#fe01f3'];
const BRILLO = ['#94562a', '#e8a030', '#ffc84a', '#ffe08a', '#fff8d8'];

/** Las luces se avivan y se apagan por turnos, sin parpadeos: cada grupo va un cuarto de vuelta detrás del anterior. */
const encender = (base) => {
  const luces = [];
  const color = (x, y) => { const o = (y * base.w + x) * 4; return `#${[...base.data.subarray(o, o + 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`; };
  for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) {
    const grupo = GRUPOS.indexOf(color(x, y));
    if (grupo >= 0) luces.push([x, y, grupo]);
  }
  const es = (x, y) => luces.some(([i, j]) => i === x && j === y);
  const centro = luces.map(([x, y]) => es(x - 1, y) && es(x + 1, y) && es(x, y - 1) && es(x, y + 1));
  return animar(base, (c, n, a) => luces.forEach(([x, y, grupo], i) => {
    const fuerza = 0.5 + 0.5 * Math.cos(a - (grupo * Math.PI) / 2);
    // Al avivarse, un halo de un píxel sobre las ramas
    if (fuerza > 0.4) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!es(x + i, y + j) && base.alpha(x + i, y + j)) c.px(x + i, y + j, mezcla(color(x + i, y + j), '#f0b850', (fuerza - 0.4) * 1.2));
    const nivel = fuerza * 3 + (centro[i] ? 1 : 0);
    c.px(x, y, mezcla(BRILLO[Math.floor(nivel)], BRILLO[Math.min(4, Math.floor(nivel) + 1)], nivel % 1));
  }));
};

/** Guirnalda de cuentas doradas que cuelga en cada piso, con una bombilla cada tanto. */
const guirnalda = (k) => {
  const n = Math.round(PISOS[k][2] * 1.25);
  return Array.from({ length: n + 1 }, (_, i) => {
    const grados = 4 + (172 * i) / n;
    const sitio = en(k, grados, 0.3 + 0.1 * Math.cos((grados * Math.PI) / 60), 0.6);
    return i % 4 === 2 ? bola(Array(6).fill(GRUPOS[(((i - 2) / 4) + k) % 4]), sitio, 1.6, { fino: true }) : bola(M.oro, sitio, 1, { fino: true, tono: () => 0.12 });
  });
};

const BOLAS = [[0, 28], [0, 56], [0, 84], [0, 112], [0, 148], [1, 42], [1, 72], [1, 104], [1, 136], [2, 32], [2, 66], [2, 98], [2, 142], [3, 52], [3, 112], [4, 84]];
const COLORES = [M.rojo, M.azul, M.oro, M.morado, M.rojo, M.rosa];
const bolas = BOLAS.flatMap(([k, g], i) => {
  const [x, y, z] = en(k, g, 0.1, 1);
  return [bola(COLORES[(i * 5 + k) % 6], [x, y, z], 2.9 - k * 0.15, { tono: () => 0.08 }), bola(M.oro, [x, y, z + 2.9], 0.8, { fino: true })];
});

/** Estrella de cinco puntas, con cuerpo. */
const estrella = {
  m: LUZ,
  d: (x, y, z) => {
    const a = Math.atan2(x, z);
    const gajo = Math.abs(((a / (Math.PI * 2)) * 5 + 10.5) % 1 - 0.5) * 2;
    return Math.max(Math.hypot(x, z) - (7.4 - 4.2 * gajo ** 0.7), Math.abs(y) - 2.2 + Math.hypot(x, z) * 0.22) * 0.55;
  },
  tono: (x) => (x < 0 ? 0.28 : 0.02),
};

export const arbol = () => ({
  /** Los cuatro, de vuelta en su sitio. */
  regalos_arbol: retrato(50, 34, [
    ...paquete(M.azul, M.blanco, [-6, -5], [12, 10, 11], 8), ...paquete(M.oro, M.verde, [8, -4], [11, 10, 13], -12),
    ...paquete(M.rojo, M.oro, [-13, 4], [11, 9, 8], -10), ...paquete(M.morado, M.oro, [2, 6], [12, 9, 8], 6),
  ], 10),
  arbol: encender(retrato(64, 98, [
    torno(M.madera, [0, 0, 8], 24, 3.4),
    torno(M.rojo, [0, 0, 0], 15, (t) => 9.4 + 3 * t), torno(M.oro, [0, 0, 12.6], 3.4, 13.2),
    // Lazo del macetero
    ...[-1, 1].flatMap((i) => [bola(M.oro, [i * 3.4, 11.8, 7], [3, 1.5, 2.2]), barra(M.oro, [i, 11.8, 6.4], [i * 3, 11.4, 1.6], 0.9)]), bola(M.oro, [0, 12.6, 7], 1.5),
    ...PISOS.map(piso), ...PISOS.slice(0, 4).flatMap((_, k) => guirnalda(k)), ...bolas, ...llevar([estrella], [0, 1, 108]),
  ], 12)),
});
