/** Punto único de carga de los datos del juego: `data/`, ya comprobado y compilado. */
import { frames } from 'virtual:atlas';
import content from 'virtual:contenido';
import { Game } from './logic/game.ts';
import { Translator } from './logic/i18n.ts';

export const game = new Game(content, (drawing) => frames[drawing]?.frame);
export const translator = new Translator(content.texts, game.languages[0]);
export const { t } = translator;
