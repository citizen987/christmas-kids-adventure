/** Suelos: cada uno da el color de un píxel. Se eligen por su nombre en `suelo: {tipo: …}`. */
import { ruido } from '../lienzo.mjs';
import { M, apagar, mezcla, rampa } from '../volumen.mjs';

/**
 * El suelo no compite con quien lo pisa: la rampa se acerca a su tono medio y pierde color, con la misma luz.
 * Las moquetas no lo necesitan: ya son lisas.
 */
const calma = (m) => m.map((k) => mezcla(apagar(k, 0.3), apagar(m[3], 0.3), 0.55));

/** Tablas anchas con el canto iluminado. */
const madera = (m) => (x, y) => {
  const fila = Math.floor(y / 9);
  const largo = 46 + Math.floor(ruido(fila, 1) * 26);
  const desde = x + Math.floor(ruido(fila, 2) * largo);
  if (y % 9 === 8) return m[1];
  if (desde % largo === 0) return m[1];
  if (y % 9 === 0 || desde % largo === 1) return m[4];
  const base = ruido(Math.floor(desde / largo), fila, 4);
  return ruido(Math.floor(desde / 11), y, 3) > 0.9 ? m[2] : base > 0.6 ? mezcla(m[3], m[4], 0.4) : base > 0.25 ? m[3] : mezcla(m[3], m[2], 0.4);
};
/** Baldosas con bisel: canto claro arriba a la izquierda y junta hundida. */
const cuadros = (a, b, t) => (x, y) => {
  if (x % t === 0 || y % t === 0) return a[2];
  const m = (Math.floor(x / t) + Math.floor(y / t)) % 2 ? a : b;
  if (x % t === 1 || y % t === 1) return m[5];
  return x % t === t - 1 || y % t === t - 1 ? mezcla(m[3], m[2], 0.5) : ruido(Math.floor(x / t), Math.floor(y / t), 11) > 0.6 ? m[4] : mezcla(m[3], m[4], 0.5);
};

/** Moqueta: mullida, con un dibujo pequeño que cambia de cuarto en cuarto. */
const moqueta = (base, motivo) => {
  const m = rampa(base);
  const claro = mezcla(m[3], m[4], 0.6);
  const oscuro = mezcla(m[3], m[2], 0.35);
  return (x, y) => {
    if (motivo(((x % 14) + 14) % 14, y % 14, (Math.floor(x / 14) + Math.floor(y / 14)) % 2)) return m[4];
    const n = ruido(x, y, 5);
    return n > 0.84 ? claro : n < 0.16 ? oscuro : m[3];
  };
};
/** Tablas en espiga: distingue el comedor del salón, que comparten espacio. */
const espiga = (m) => (x, y) => {
  const lado = Math.floor(x / 14) % 2;
  const v = y + (lado ? x % 14 : 13 - (x % 14));
  if (x % 14 === 0) return m[1];
  if (v % 8 === 0) return m[1];
  return v % 8 === 1 ? m[4] : ruido(Math.floor(v / 8), Math.floor(x / 14), 6) > 0.5 ? m[3] : mezcla(m[3], m[2], 0.45);
};

export const suelos = {
  espiga: espiga(calma(rampa('#96603a'))),
  moqueta_ninos: moqueta('#7fa9cc', (i, j, k) => (k ? Math.abs(i - 7) + Math.abs(j - 7) < 2 : i === 7 && j === 7)),
  moqueta_padres: moqueta('#c48f86', (i, j) => (i + j) % 14 === 0 && (i - j + 28) % 14 < 5),
  moqueta_abuelos: moqueta('#84465c', (i, j, k) => k === 1 && Math.abs(i - 7) + Math.abs(j - 7) === 3),
  moqueta_tios: moqueta('#7f9a70', (i) => i === 3 || i === 5),
  moqueta_juegos: moqueta('#48598a', (i, j, k) => k === 1 && ((i === 7 && Math.abs(j - 7) < 3) || (j === 7 && Math.abs(i - 7) < 3))),
  terracota: cuadros(calma(rampa('#c07a55')), calma(rampa('#ad6646')), 13),
  parque: madera(calma(rampa('#b27a48'))),
  baldosa: cuadros(calma(rampa('#e6d6b4', '#6b4a5a', '#ffffff')), calma(rampa('#d9c39a', '#6b4a5a', '#ffffff')), 14),
  azulejo: cuadros(calma(rampa('#bcdeea', '#3f5f94', '#ffffff')), calma(rampa('#a4cfe0', '#3f5f94', '#ffffff')), 12),
  escalones: (x, y) => { const j = (y - 516) % 7; return j === 0 ? M.piedra[5] : j < 4 ? M.piedra[ruido(Math.floor(x / 9), y, 21) > 0.7 ? 3 : 4] : j === 4 ? M.piedra[3] : M.piedra[j === 5 ? 1 : 0]; },
  tablones: madera(calma(rampa('#8f6547'))),
};
