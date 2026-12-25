/** Muebles y decoración de la casa, por estancia. Cada dibujo se apoya por el centro de su borde inferior. */
import { azar } from '../lienzo.mjs';
import { asientos } from './asientos.mjs';
import { bano } from './bano.mjs';
import { camas } from './camas.mjs';
import { cocina } from './cocina.mjs';
import { comedor } from './comedor.mjs';
import { dormitorios } from './dormitorios.mjs';
import { arbol } from './arbol.mjs';
import { exterior } from './exterior.mjs';
import { juegos } from './juegos.mjs';
import { paredes } from './paredes.mjs';
import { pasos } from './pasos.mjs';
import { pelusin } from './pelusin.mjs';
import { salon } from './salon.mjs';
import { suelo } from './suelo.mjs';

export function muebles() {
  // Azar compartido: cambiar el orden cambiaría los dibujos.
  const r = azar(11);
  return { ...suelo(), ...paredes(r), ...pasos(), ...camas(), ...dormitorios(r), ...salon(), ...bano(), ...juegos(), ...cocina(), ...asientos(), ...comedor(), ...exterior(), ...arbol(), ...pelusin() };
}
