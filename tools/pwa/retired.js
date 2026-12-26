/**
 * Salida de emergencia: ocupa el sitio de `worker.js` si hubiera que retirarlo. Borra lo que guardó,
 * se quita a sí mismo y pide a las páginas que se recarguen, ya desde internet. No toca la partida.
 * Se activa con OFFLINE en `vite.config.ts`.
 */
const PREFIX = 'christmas-kids-adventure:';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(PREFIX)) await caches.delete(key);
  await self.clients.claim();
  await self.registration.unregister();
  for (const client of await self.clients.matchAll()) client.postMessage({ build: 'retirado' });
})()));
