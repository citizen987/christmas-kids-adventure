/**
 * Guarda en el móvil cada versión del juego, entera, y la sirve desde ahí: abre al momento y sin conexión.
 * El navegador lo compara con el publicado al abrir el juego. Si ha cambiado, baja la versión nueva
 * por detrás y, solo cuando está completa, pasa a servirla. `plugin.ts` rellena BUILD y FILES.
 */
/* global BUILD, FILES */
const PREFIX = 'christmas-kids-adventure:';
/** Versiones que se conservan: puede haber otra pestaña abierta con una anterior. */
const KEPT = 3;
const PAGE = 'index.html';
/** Los de `assets/` llevan su huella en el nombre: si se llaman igual, son iguales. */
const isStamped = (file) => file.startsWith('assets/');
const url = (file) => new URL(file, self.registration.scope).href;
const ours = async () => (await caches.keys()).filter((key) => key.startsWith(PREFIX));

/** En la versión actual y, si no, en las anteriores, de la más nueva a la más vieja. */
async function find(address) {
  const others = (await ours()).filter((key) => key !== PREFIX + BUILD).reverse();
  for (const key of [PREFIX + BUILD, ...others]) {
    const found = await (await caches.open(key)).match(address, { ignoreSearch: true, ignoreVary: true });
    if (found) return found;
  }
  return undefined;
}

async function keep(cache, file) {
  // Lo que no ha cambiado, o se bajó antes de que se cortara la conexión, no se vuelve a bajar.
  if (isStamped(file)) {
    const known = await find(url(file));
    if (known) return cache.put(url(file), known);
  }
  let response = isStamped(file) ? await fetch(url(file)) : null;
  // El navegador también recuerda un rato los fallos: antes de rendirse, se pregunta de verdad.
  if (!response?.ok) response = await fetch(url(file), { cache: 'reload' });
  if (!response.ok || response.redirected) throw new Error(`${file}: ${response.status}`);
  // Recién publicado, puede llegar aún la página anterior: se deja para la próxima vez.
  if (file === PAGE && !(await response.clone().text()).includes(BUILD)) throw new Error('la página es de otra versión');
  return cache.put(url(file), response);
}

self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(PREFIX + BUILD);
  await Promise.all(FILES.map((file) => keep(cache, file)));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (event) => event.waitUntil((async () => {
  const others = (await ours()).filter((key) => key !== PREFIX + BUILD);
  await Promise.all(others.slice(0, Math.max(0, others.length - KEPT + 1)).map((key) => caches.delete(key)));
  await self.clients.claim();
  // Cada página decide cuándo cambiar: nunca en plena partida.
  for (const client of await self.clients.matchAll()) client.postMessage({ build: BUILD });
})()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const path = request.url.slice(self.registration.scope.length).split(/[?#]/)[0];
  event.respondWith(find(url(path || PAGE)).then((found) => found ?? fetch(request)));
});
