/** El juego guardado en el móvil: instalarlo, abrirlo sin conexión y que llegue siempre a la última versión. */
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { test as base, expect, boton, cabe } from './ayudas';
import { compiled, later, Site } from './publicacion';
import type { Page } from '@playwright/test';

const test = base.extend<{ site: Site; url: string }>({
  site: async ({}, use) => { const site = new Site(compiled()); await use(site); site.close(); },
  url: async ({ site }, use) => use(await site.open()),
});
test.use({ serviceWorkers: 'allow' });
test.beforeEach(({}, info) => test.skip(info.project.name !== 'vertical', 'no depende de cómo se sujete el móvil'));

const B = '99.0.0';
const version = (page: Page) => page.getByTestId('menu').getByText(/^Versión/);
/** Ya está entero en el móvil y lo sirve él. */
const guardado = (page: Page) => page.evaluate(async () => {
  const { active } = await navigator.serviceWorker.ready;
  if (active!.state !== 'activated') await new Promise((done) => active!.addEventListener('statechange', done, { once: true }));
});
const jugar = async (page: Page, nombre = 'Nora') => {
  await boton(page, 'Nueva partida').tap();
  await page.getByTestId('hero-nora').tap();
  await page.getByLabel('Tu nombre').fill(nombre);
  await boton(page, '¡A jugar!').tap();
  await expect(page.getByTestId('room')).toHaveText('Cuarto de los niños');
};
const salir = async (page: Page) => {
  await boton(page, 'Pausar').tap();
  await boton(page, 'Salir').tap();
  await expect(page.getByTestId('menu')).toBeVisible();
};

test('se puede instalar: manifiesto e iconos', async ({ page, site, url }) => {
  await page.goto(url);
  const cdp = await page.context().newCDPSession(page);
  // Lo que Chrome mira para ofrecer la instalación.
  const { errors, data } = await cdp.send('Page.getAppManifest');
  expect(errors).toEqual([]);
  const manifest = JSON.parse(data!);
  expect(manifest).toMatchObject({ name: 'Christmas Kids Adventure', start_url: './', scope: './', display: 'fullscreen', orientation: 'any' });
  for (const { src, sizes } of manifest.icons) {
    const { width, height } = PNG.sync.read(site.files.get(src.slice(2))!);
    expect(`${width}x${height}`).toBe(sizes);
  }
  expect(manifest.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes} ${i.purpose}`)).toEqual(['192x192 any', '512x512 any', '512x512 maskable']);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // Las pruebas se abren como en incógnito, donde no se instala nada.
  expect(installabilityErrors.filter((e) => e.errorId !== 'in-incognito')).toEqual([]);
});

test('al compartir el enlace sale la postal, que no se guarda en el móvil', async ({ page, site, url }) => {
  await page.goto(url);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:.*\/postal\.png$/);
  expect(site.files.has('postal.png')).toBe(true);
  expect(site.files.get('sw.js')!.toString()).not.toContain('postal.png');
});

for (const network of ['cortada', 'colgada'] as const) {
  test(`tras la primera visita se juega con la conexión ${network}`, async ({ page, site, url }) => {
    await page.goto(url);
    await guardado(page);
    site.network = network;
    site.asked.length = 0;
    await page.goto(`${url}?debug=4`, { timeout: 5000 });
    expect(await page.evaluate(() => '__juego' in window)).toBe(true);
    // Phaser se carga ahora por primera vez: tenía que estar ya guardado.
    await jugar(page);
    // Lo único que se pregunta fuera es si hay versión nueva.
    expect(site.asked.filter((f) => f !== 'sw.js')).toEqual([]);
  });
}

test('al abrir tras publicar, llega solo a la versión nueva y conserva partida y ajustes', async ({ page, site, url }) => {
  await page.goto(url);
  await guardado(page);
  await boton(page, 'Ajustes').tap();
  await boton(page, 'Grande').tap();
  await boton(page, 'Volver').tap();
  await jugar(page, 'Lía');
  await page.goto('about:blank');
  site.files = later(site.files, B);
  site.asked.length = 0;
  await page.goto(url);
  await expect(version(page)).toContainText(B);
  await expect(page.locator('html')).toHaveAttribute('data-text', 'grande');
  await expect(page.getByTestId('menu')).toContainText('Lía');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('room')).toHaveText('Cuarto de los niños');
  // Y ya no se mueve de ahí, tampoco sin conexión.
  site.network = 'cortada';
  await page.goto(url);
  await expect(version(page)).toContainText(B);
});

test('si sale una versión en plena partida, espera a volver al menú', async ({ page, site, url }) => {
  await page.goto(url);
  await guardado(page);
  await jugar(page, 'Lía');
  await page.evaluate(() => Object.assign(window, { misma: true }));
  site.files = later(site.files, B);
  // Al volver de otra aplicación, aunque lleve días abierta, pregunta por su cuenta.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBe(2);
  await guardado(page);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => 'misma' in window)).toBe(true);
  // Reiniciar vuelve a cargar archivos de la versión anterior, que en internet ya no están.
  await boton(page, 'Pausar').tap();
  await boton(page, 'Reiniciar').tap();
  await boton(page, 'Sí, reiniciar').tap();
  await expect(page.getByTestId('room')).toHaveText('Cuarto de los niños');
  expect(await page.evaluate(() => 'misma' in window)).toBe(true);
  await salir(page);
  await expect(version(page)).toContainText(B);
  await expect(page.getByTestId('menu')).toContainText('Lía');
});

test('con el menú abierto mientras sale otra versión, aún se puede empezar con la de antes', async ({ page, site, url }) => {
  await page.goto(url);
  await guardado(page);
  site.files = later(site.files, B);
  await jugar(page);
  await salir(page);
  // Salir al menú ya pregunta si hay versión nueva.
  await expect(version(page)).toContainText(B);
});

test('una versión a medio bajar no se usa, y se completa otro día', async ({ page, site, url }) => {
  await page.goto(url);
  const antes = await version(page).textContent();
  await guardado(page);
  site.files = later(site.files, B);
  site.broken = (file) => /game-/.test(file);
  site.asked.length = 0;
  await page.goto(url);
  await expect.poll(() => site.asked.some((f) => /game-/.test(f))).toBe(true);
  await page.waitForTimeout(1200);
  await expect(version(page)).toHaveText(antes!);
  await jugar(page);
  site.broken = () => false;
  site.asked.length = 0;
  await page.goto(url);
  await expect(version(page)).toContainText(B);
  // Lo que ya se había bajado no se repite.
  expect(site.asked.filter((f) => /atlas-/.test(f))).toEqual([]);
});

test('solo conserva las tres últimas versiones y no toca lo que guarden otros juegos del mismo sitio', async ({ page, site, url }) => {
  await page.goto(url);
  await guardado(page);
  await page.evaluate(() => caches.open('otro-juego'));
  const original = site.files;
  for (const v of ['97.0.0', '98.0.0', B]) {
    site.files = later(original, v);
    await page.goto(url);
    await expect(version(page)).toContainText(v);
  }
  const keys = await page.evaluate(() => caches.keys());
  expect(keys).toContain('otro-juego');
  expect(keys.filter((k) => k !== 'otro-juego').map((k) => k.replace(/.*:|-.*/g, ''))).toEqual(['97.0.0', '98.0.0', B]);
});

test('salida de emergencia: se retira solo, vuelve a internet y no borra la partida', async ({ page, site, url }) => {
  await page.goto(url);
  await guardado(page);
  await jugar(page, 'Lía');
  await page.evaluate(() => caches.open('otro-juego'));
  site.files = new Map(later(site.files, B)).set('sw.js', readFileSync('tools/pwa/retired.js'));
  let loads = 0;
  page.on('load', () => loads++);
  await page.goto(url);
  await expect(version(page)).toContainText(B);
  await expect(page.getByTestId('menu')).toContainText('Lía');
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => caches.keys())).toEqual(['otro-juego']);
  // Abrir y cambiar: nada de recargas en bucle.
  expect(loads).toBeLessThanOrEqual(2);
});

test('el botón de instalar sale solo cuando el navegador lo ofrece, y cabe', async ({ page }) => {
  await page.goto('./');
  await expect(boton(page, 'Instalar')).toHaveCount(0);
  const ofrecer = () => page.evaluate(() => {
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: () => { document.title = 'instalando'; return Promise.resolve(); } });
    window.dispatchEvent(offer);
  });
  await jugar(page);
  await salir(page);
  for (const [width, height] of [[360, 603], [375, 548], [320, 460], [740, 290]]) {
    await page.setViewportSize({ width, height });
    await ofrecer();
    await expect(boton(page, 'Instalar')).toBeVisible();
    await cabe(page, 'menu');
  }
  await boton(page, 'Instalar').tap();
  await expect(page).toHaveTitle('instalando');
  await expect(boton(page, 'Instalar')).toHaveCount(0);
});
