/** Lo que tapa la interfaz por abajo, la carta o los objetos, nunca tapa a quien juega ni a quien habla. */
import type { Page } from '@playwright/test';
import { estado, expect, quieto, test, tocar } from './ayudas.ts';

const SAVE = 'christmas-kids-adventure:partida';
const SETTINGS = 'christmas-kids-adventure:ajustes';
const TODAS = ['bano', 'caseta', 'cocina', 'comedor', 'dorm_abuelos', 'dorm_ninos', 'dorm_padres', 'dorm_tios', 'jardin', 'piscina', 'recibidor', 'sala_juegos', 'salon'];
/** Lo que mide un personaje de pie, en píxeles del escenario, y lo que mide su cara. */
const ALTO = 34;
const CARA = 20;

type Punto = { x: number; y: number };

/** Continúa una partida con toda la casa vista, en ese punto y con esos objetos. */
async function seguir(page: Page, pos: Punto, text: string, inventory: string[] = []) {
  await page.goto('./?debug=4');
  await page.locator('.boton.principal').tap();
  await page.getByTestId('hero-nora').tap();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  await page.goto('./?debug=4');
  await page.evaluate(([save, settings, pos, text, inventory, rooms]) => {
    localStorage.setItem(save, JSON.stringify({ ...JSON.parse(localStorage.getItem(save)!), pos, inventory, taken: inventory, visitedRooms: rooms }));
    localStorage.setItem(settings, JSON.stringify({ ...JSON.parse(localStorage.getItem(settings) ?? '{}'), text, gestures: ['drag', 'pinch', 'hold'] }));
  }, [SAVE, SETTINGS, pos, text, inventory, TODAS] as const);
  await page.reload();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
}

const enPantalla = (page: Page, p: Punto) => page.evaluate((p) => window.__juego.screenOf(p)!, p);
/** Espera a que la vista esté quieta y dice dónde ha quedado un punto. */
async function parada(page: Page, p: Punto) {
  let before: Punto;
  await expect.poll(async () => {
    before = await enPantalla(page, p);
    await page.waitForTimeout(400);
    const now = await enPantalla(page, p);
    return Math.hypot(now.x - before.x, now.y - before.y);
  }, { intervals: [0], timeout: 15_000 }).toBe(0);
  return before!;
}

/** Con quién se habla, dónde está y desde dónde se va. */
const CHARLAS: { con: string; desde: Punto; mueble?: string }[] = [
  { con: 'bruno', desde: { x: 372, y: 860 } },
  { con: 'muñeco de nieve', desde: { x: 420, y: 846 }, mueble: 'muneco_nieve' },
  { con: 'siro', desde: { x: 424, y: 700 } },
  { con: 'livia', desde: { x: 330, y: 176 } },
];

for (const [width, height] of [[360, 603], [320, 460], [740, 290]]) {
  for (const text of ['normal', 'grande']) {
    test.describe(`${width}×${height} con texto ${text}`, () => {
      test.beforeEach(async ({ page }, info) => {
        test.skip(info.project.name !== 'vertical', 'el tamaño lo pone la prueba');
        await page.setViewportSize({ width, height });
      });

      for (const { con, desde, mueble } of CHARLAS) {
        test(`hablando con ${con} se ven los dos por encima de la carta`, async ({ page }, info) => {
          await seguir(page, desde, text);
          const other = mueble
            ? (await page.evaluate((m) => window.__juego.furniture(m), mueble))[0]
            : (await page.evaluate((id) => window.__juego.characters().find((c) => c.id === id)!, con));
          await tocar(page, mueble ? other : { x: other.x, y: other.y - 10 });
          const dialog = page.getByTestId('dialog');
          await expect(dialog).toBeVisible();
          const { pos } = await estado(page);
          const place = await parada(page, pos);
          await page.screenshot({ path: info.outputPath('charla.png') });
          const people = mueble ? [pos] : [pos, other];
          // En el móvil más pequeño con texto grande basta con las caras.
          const shown = width === 320 && text === 'grande' ? CARA : ALTO;
          while (await dialog.isVisible()) {
            const card = (await page.locator('.caja strong').boundingBox())!.y;
            for (const p of people) {
              const head = await enPantalla(page, { x: p.x, y: p.y - ALTO });
              const low = await enPantalla(page, { x: p.x, y: p.y - ALTO + shown });
              expect(head.y, 'la cabeza no se sale').toBeGreaterThanOrEqual(0);
              expect(low.y, 'la carta no tapa').toBeLessThanOrEqual(card);
              expect(head.x).toBeGreaterThan(10);
              expect(head.x).toBeLessThan(width - 10);
            }
            if (mueble) expect((await enPantalla(page, other)).y).toBeLessThan(card);
            expect(await enPantalla(page, pos), 'de una frase a otra no se mueve').toEqual(place);
            await page.waitForTimeout(320);
            await dialog.tap();
          }
          // Al cerrarla, la vista vuelve a su sitio.
          await parada(page, pos);
          expect((await enPantalla(page, pos)).y).toBeGreaterThanOrEqual(place.y - 1);
        });
      }

      test('hablando por el walkie detrás de un abeto, ni el abeto ni la carta tapan', async ({ page }, info) => {
        const pos = { x: 502, y: 822 };
        await seguir(page, pos, text);
        await page.getByTestId('walkie').tap();
        await expect(page.getByTestId('dialog')).toBeVisible();
        const feet = await parada(page, pos);
        await page.screenshot({ path: info.outputPath('abeto.png') });
        expect(feet.y).toBeLessThanOrEqual((await page.locator('.caja strong').boundingBox())!.y);
        expect((await enPantalla(page, { x: pos.x, y: pos.y - ALTO })).y).toBeGreaterThanOrEqual(0);
        await expect.poll(() => page.evaluate(() => Math.min(...window.__juego.alphas('abeto_grande')))).toBeCloseTo(0.45);
      });

      test('junto a la valla de abajo, los objetos no tapan a nadie, y fuera no se pisa', async ({ page }, info) => {
        await seguir(page, { x: 270, y: 850 }, text, ['galleta', 'pelota', 'zanahoria', 'bufanda']);
        await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(4);
        const [{ x, y }] = (await page.evaluate(() => window.__juego.route({ x: 270, y: 1000 }))).slice(-1);
        await tocar(page, { x, y });
        await quieto(page);
        const feet = await parada(page, (await estado(page)).pos);
        await page.screenshot({ path: info.outputPath('valla.png') });
        const items = (await page.getByTestId('inventory').boundingBox())!;
        expect(feet.y).toBeLessThan(items.y);
        // Un toque en la nieve de fuera, al lado de los objetos.
        await page.touchscreen.tap(12, height - 6);
        await quieto(page);
        const { pos } = await estado(page);
        expect(pos.y).toBeLessThan(900);
        expect((await parada(page, pos)).y).toBeLessThan(items.y);
      });
    });
  }
}
