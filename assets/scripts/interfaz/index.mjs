/** Interfaz: marcos que se estiran, adornos y fondo de los menús. */
import { adornos } from './adornos.mjs';
import { marcos } from './marcos.mjs';
import { paisaje } from './paisaje.mjs';

export const interfaz = () => ({ ...marcos(), ...adornos(), ...paisaje() });
