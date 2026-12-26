/**
 * Cómo es cada persona. Alturas de `pierna` y `cuerpo`; medias anchuras de `hombros` y `barriga`; `cabeza`, medio ancho,
 * medio fondo y media altura. Peinados y barbas están en `cabeza.mjs`; la ropa, en `figura.mjs`; y el `gesto` al hablar, en `gestos.mjs`.
 * `caras`: las expresiones de su retrato, de las de `rasgos.mjs`. Solo las que usa el guion.
 */
import { M, rampa } from '../volumen.mjs';

const tinte = (k, brillo = '#ffe0a8') => rampa(k, '#1c1026', brillo);
const NEGRO = tinte('#352a2e', '#a08a88');
const CANAS = rampa('#a9a7b0', '#38324a', '#ffffff');
const VAQUERO = rampa('#46659c');
const TODAS = ['contento', 'sorprendido', 'preocupado', 'riendo'];

export const GENTE = {
  aleix: {
    gesto: 'saluda', caras: TODAS,
    pierna: 7, cuerpo: 9, hombros: 4.6, barriga: 4.4, cabeza: [6.8, 6.2, 6.6], nino: true,
    pelo: tinte('#a87848'), corte: 'flequillo', cejas: '#7c5432', ojos: '#5a3a26',
    ropa: M.rojo, greca: M.blanco, pantalon: VAQUERO, zapato: M.blanco,
  },
  nora: {
    gesto: 'palmas', caras: TODAS,
    pierna: 7, cuerpo: 9, hombros: 4.4, barriga: 4.8, cabeza: [6.8, 6.2, 6.6], nino: true, pestanas: true,
    pelo: tinte('#a5703f'), corte: 'ondas', lazo: M.rojo, cejas: '#7c5432', ojos: '#4a2e20',
    ropa: M.verde, greca: M.oro, falda: M.rosa, pantalon: M.blanco, zapato: M.rojo,
  },
  roman: {
    gesto: 'explica', caras: TODAS,
    pierna: 9, cuerpo: 14, hombros: 7.6, barriga: 9, cabeza: [6.6, 6.4, 6.8],
    pelo: CANAS, corte: 'corona', barba: 'perilla', cejas: '#6a6470', ojos: '#4a3428', gafas: '#2a2430',
    ropa: M.mostaza, chaleco: M.verde, pantalon: M.carbon, zapato: M.oscura,
  },
  elisa: {
    gesto: 'palmas', caras: TODAS,
    pierna: 9, cuerpo: 12, hombros: 5.8, barriga: 6.6, cabeza: [6.5, 6.2, 6.5], pestanas: true,
    pelo: tinte('#93273a', '#ff9a8a'), corte: 'melenita', cejas: '#6a2a34', ojos: '#5a3a28', gafas: '#c98a78', labios: '#c24a58',
    ropa: M.morado, delantal: M.blanco, falda: M.morado, pantalon: M.carbon, zapato: M.oscura,
  },
  damian: {
    gesto: 'brazos', caras: TODAS,
    pierna: 14, cuerpo: 13, hombros: 6.4, barriga: 5.4, cabeza: [6, 6, 6.7],
    pelo: NEGRO, corte: 'degradado', barba: 'cerrada', cejas: '#2a1f24', ojos: '#3a261e',
    ropa: M.azul, greca: M.blanco, pantalon: rampa('#6a5648'), zapato: M.oscura,
  },
  livia: {
    gesto: 'cadera', caras: ['contento', 'sorprendido', 'preocupado'],
    pierna: 12, cuerpo: 11.5, hombros: 5, barriga: 4.8, cabeza: [6.2, 6, 6.5], pestanas: true,
    pelo: tinte('#64412e'), corte: 'media', cejas: '#4a2e22', ojos: '#4a2e20', gafas: '#b58d84', labios: '#cc5a60',
    ropa: M.crema, chaqueta: rampa('#3f4a86'), flores: M.rosa, pantalon: VAQUERO, zapato: M.blanco,
  },
  sira: {
    gesto: 'hombros', caras: ['contento', 'preocupado', 'riendo'],
    pierna: 12.5, cuerpo: 12, hombros: 5.4, barriga: 5.4, cabeza: [6.3, 6.1, 6.6], pestanas: true,
    pelo: tinte('#94643c'), corte: 'larga', cejas: '#6a4630', ojos: '#4c3626', gafas: '#241a26', labios: '#cc5a60',
    ropa: M.blanco, bufanda: M.rojo, pantalon: M.carbon, zapato: M.oscura,
  },
  bruno: {
    gesto: 'barriga', caras: TODAS,
    pierna: 12, cuerpo: 13.5, hombros: 7.6, barriga: 7, cabeza: [6.5, 6.4, 7],
    pelo: tinte('#4a3630', '#c09a80'), corte: 'rapado', barba: 'corta', cejas: '#33242a', ojos: '#3a261e', gafas: '#7c7684',
    ropa: M.hoja, bufanda: M.rojo, pantalon: rampa('#5e4c42'), zapato: M.oscura,
  },
};
