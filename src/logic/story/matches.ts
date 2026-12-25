import { ANY, type Trigger } from './types.ts';

/** ¿Responde una escena con este desencadenante a lo que ha pasado? Lo que no concreta, le vale todo. */
export function matches(scene: Trigger, happened: Trigger): boolean {
  return scene.on === happened.on
    && (scene.id === happened.id || scene.id === ANY)
    && (scene.with === undefined || scene.with === happened.with)
    && (scene.room === undefined || scene.room === happened.room);
}
