/** Lo que se hace con los dedos: mirar alrededor, alejar la vista y no ampliar la página. */
import type { Page } from '@playwright/test';
import { boton, deslizar, empezar, estado, expect, hablar, quieto, test, tocar, vistaQuieta } from './ayudas';

/** Dónde se ve en pantalla el protagonista. */
const heroe = (page: Page) => page.evaluate(() => window.__juego.screenOf(window.__juego.state()!.pos)!);
const ampliada = (page: Page) => page.evaluate(() => visualViewport!.scale);
const centro = (page: Page) => { const { width, height } = page.viewportSize()!; return { x: width / 2, y: height / 2 }; };
/** Separa dos dedos en el centro de la pantalla, o los junta. */
const pellizcar = async (page: Page, desde = 30, hasta = 130) => {
  const { x, y } = centro(page);
  await deslizar(page, [[x - desde, y], [x - hasta, y]], [[x + desde, y], [x + hasta, y]]);
};
/** Deja un dedo quieto en el centro más de lo que dura un toque. */
const mantener = async (page: Page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [centro(page)] });
  await page.waitForTimeout(800);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
};
/** Lo que miden en pantalla cien píxeles del escenario. */
const ancho = (page: Page) => page.evaluate(() => Math.round(window.__juego.screenOf({ x: 100, y: 0 })!.x - window.__juego.screenOf({ x: 0, y: 0 })!.x));

test('arrastrar mueve la vista sin andar, y al tocar vuelve', async ({ page }) => {
  await empezar(page);
  const { pos } = await estado(page);
  const antes = await heroe(page);
  const { x, y } = centro(page);
  await deslizar(page, [[x, y + 90], [x, y - 90]]);
  expect((await heroe(page)).y).toBeLessThan(antes.y - 100);
  await page.waitForTimeout(1000);
  expect((await estado(page)).pos).toEqual(pos);
  expect((await heroe(page)).y).toBeLessThan(antes.y - 100);
  await page.touchscreen.tap(x, y);
  await quieto(page);
  expect((await estado(page)).pos).not.toEqual(pos);
  await expect.poll(async () => { const { y } = await heroe(page); return y > 0 && y < page.viewportSize()!.height; }).toBe(true);
});

test('pellizcar no hace andar ni amplía la página', async ({ page }) => {
  await page.goto('./?debug=4');
  await pellizcar(page);
  expect(await ampliada(page)).toBe(1);
  await empezar(page);
  const { pos } = await estado(page);
  await pellizcar(page);
  await page.waitForTimeout(300);
  expect((await estado(page)).pos).toEqual(pos);
  await tocar(page, (await page.evaluate(() => window.__juego.furniture('reloj')))[0]);
  await expect(page.getByTestId('dialog')).toBeVisible();
  await pellizcar(page);
  expect(await ampliada(page)).toBe(1);
});

test('pellizcar acerca y aleja; de cerca se conserva la distancia al andar', async ({ page }) => {
  await empezar(page);
  const normal = await ancho(page);
  await pellizcar(page);
  await expect.poll(() => ancho(page)).toBeGreaterThan(normal * 1.2);
  await page.waitForTimeout(500);
  const cerca = await ancho(page);
  await tocar(page, { x: 140, y: 176 });
  expect((await estado(page)).pos).toEqual({ x: 140, y: 176 });
  expect(await ancho(page)).toBe(cerca);
  // Del todo lejos es lo mismo que con la lupa, y la lupa lo sabe.
  await pellizcar(page, 150, 20);
  await expect(boton(page, 'Ver de cerca')).toBeVisible();
  await expect.poll(() => ancho(page)).toBeLessThan(normal * 0.7);
  await boton(page, 'Ver de cerca').tap();
  await expect.poll(() => ancho(page)).toBe(normal);
});

test('la lupa aleja la vista; al tocar un sitio se va hasta allí y se acerca', async ({ page }) => {
  await empezar(page);
  const cerca = await ancho(page);
  await boton(page, 'Ver la casa desde lejos').tap();
  await expect.poll(() => ancho(page)).toBeLessThan(cerca * 0.7);
  await boton(page, 'Ver de cerca').tap();
  await expect.poll(() => ancho(page)).toBe(cerca);
  await boton(page, 'Ver la casa desde lejos').tap();
  await expect.poll(() => ancho(page)).toBeLessThan(cerca * 0.7);
  // Con la vista aún moviéndose, el toque caería en otro sitio.
  await vistaQuieta(page);
  const alli = await page.evaluate(() => window.__juego.screenOf({ x: 220, y: 300 })!);
  await page.touchscreen.tap(alli.x, alli.y);
  await expect.poll(() => ancho(page)).toBe(cerca);
  await quieto(page);
  const { pos, visitedRooms } = await estado(page);
  expect(Math.hypot(pos.x - 220, pos.y - 300)).toBeLessThan(12);
  expect(visitedRooms).toContain('salon');
  await expect(boton(page, 'Ver la casa desde lejos')).toBeVisible();
});

test('a quien está en una estancia sin visitar no se le ve ni se le puede tocar', async ({ page }) => {
  await empezar(page);
  const livia = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'livia')!;
  const visto = () => page.evaluate((p) => window.__juego.discovered(p), livia);
  expect(await visto()).toBe(false);
  await hablar(page, 'livia');
  expect(await visto()).toBe(true);
  expect((await estado(page)).talks).toEqual({ livia: 1 });
});

test('tocar el suelo pegado a un botón no pulsa el botón', async ({ page }) => {
  await empezar(page);
  const lupa = page.getByTestId('magnifier');
  const { x, y, height } = (await lupa.boundingBox())!;
  for (const lejos of [2, 5, 8, 11, 14, 20]) {
    await page.touchscreen.tap(x - lejos, y + height / 2);
    await page.waitForTimeout(100);
    await expect(lupa, `a ${lejos} px`).not.toHaveClass(/lejos/, { timeout: 500 });
  }
});

test('dejar el dedo quieto señala lo que se puede tocar, sin andar', async ({ page }) => {
  await empezar(page);
  const { pos } = await estado(page);
  await mantener(page);
  const cuantas = await page.evaluate(() => window.__juego.sparks());
  // En el cuarto: el otro niño, la pelusa, y los muebles que contestan. Nada de las zonas sin visitar.
  expect(cuantas).toBeGreaterThanOrEqual(3);
  expect(cuantas).toBeLessThan(8);
  expect(await page.evaluate(() => window.__juego.sounds())).toContain('destello');
  expect((await estado(page)).pos).toEqual(pos);
  await expect.poll(() => page.evaluate(() => window.__juego.sparks())).toBe(0);
  // Después se sigue tocando como siempre.
  await tocar(page, { x: 140, y: 176 });
  expect((await estado(page)).pos).toEqual({ x: 140, y: 176 });
});

test('las pistas enseñan los gestos una sola vez', async ({ page }) => {
  await empezar(page);
  await expect(page.getByTestId('hint-drag')).toBeVisible({ timeout: 10_000 });
  // Caben en la pantalla.
  const caja = (await page.getByTestId('toast').boundingBox())!;
  expect(caja.x).toBeGreaterThanOrEqual(0);
  expect(caja.x + caja.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  const { x, y } = centro(page);
  await deslizar(page, [[x, y + 60], [x, y - 60]]);
  await expect(page.getByTestId('hint-drag')).toBeHidden();
  await pellizcar(page);
  await mantener(page);
  await page.reload();
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('room')).not.toBeEmpty();
  await page.waitForTimeout(6000);
  await expect(page.getByTestId('toast')).not.toBeVisible();
});
