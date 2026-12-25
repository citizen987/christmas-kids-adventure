/** Punto único de carga de los datos del juego: `data/`, ya comprobado y compilado. */
import content from 'virtual:contenido';
import { Game } from './logic/game.ts';
import { createTranslate } from './logic/i18n.ts';

export const game = new Game(content);
export const t = createTranslate(content.texts);
