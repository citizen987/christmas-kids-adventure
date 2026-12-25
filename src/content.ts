/** Punto único de carga de los datos del juego. */
import mapJson from '../data/mapa.json';
import furnitureJson from '../data/mobiliario.json';
import charactersJson from '../data/personajes.json';
import itemsJson from '../data/objetos.json';
import dialoguesJson from '../data/dialogos.json';
import es from '../data/i18n/es.json';
import { createTranslate } from './logic/i18n';
import type { FurnitureDef, HeroId, MapData } from './logic/types';
import { World } from './logic/world';

export const map = mapJson as unknown as MapData;
export const furniture: Record<string, FurnitureDef> = furnitureJson;
export const characters: Record<string, { kind: string; playable?: boolean }> = charactersJson;
export const items: Record<string, { sprite: string }> = itemsJson;
export const dialogues: Record<string, string[][]> = dialoguesJson;
export const texts: Record<string, string> = es;

export const t = createTranslate(texts);
export const worldFor = (hero: HeroId): World => new World(map, furniture, hero);
