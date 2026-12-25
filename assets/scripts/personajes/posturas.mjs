/**
 * Fotogramas de cada vista de un personaje, en este orden. Los usan los dibujos, el atlas y, con los mismos
 * números, `src/engine/actor.ts`. Al hablar se alternan los dos últimos: boca abierta y cerrada, y el gesto
 * cambia un poco. En los perros son la cola a un lado y a otro, con la lengua fuera.
 */
export const POSTURAS = 7;
export const [QUIETO, PASO_A, PASO_B, PARPADEO, AIRE, HABLA_A, HABLA_B] = [0, 1, 2, 3, 4, 5, 6];
