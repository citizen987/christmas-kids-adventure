/** Genera las capturas de `docs/capturas/`. Solo se ejecuta con `npm run capturas`. */
import type { Page } from '@playwright/test';
import { boton, empezar, expect, quieto, test } from './ayudas';

test.skip(!process.env.CAPTURAS, 'solo bajo petición');

const foto = (page: Page, name: string) => page.screenshot({ path: `docs/capturas/${name}.png` });

/** Coloca la partida guardada en un punto del mapa para retratarlo. */
async function en(page: Page, x: number, y: number, facing = 'down') {
  await page.goto('./?debug');
  await page.evaluate(([x, y, facing]) => {
    const key = 'christmas-kids-adventure:partida';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), pos: { x, y }, facing, version: 2, inventory: ['galleta'] }));
  }, [x, y, facing]);
  await page.reload();
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  await expect(page.getByTestId('room')).not.toBeEmpty();
  await page.waitForTimeout(400);
}

test('capturas', async ({ page }) => {
  await page.goto('./');
  await page.waitForTimeout(300);
  await foto(page, '01-menu');
  await boton(page, 'Nueva partida').tap();
  await foto(page, '02-protagonista');
  await empezar(page);
  await page.waitForTimeout(400);
  await foto(page, '03-cuarto-ninos');
  await en(page, 110, 300);
  await foto(page, '04-salon');
  await en(page, 380, 266, 'right');
  const elisa = await page.evaluate(() => window.__juego.screenOf({ x: 404, y: 254 })!);
  await page.touchscreen.tap(elisa.x, elisa.y);
  await expect(page.getByTestId('dialog')).toBeVisible();
  await foto(page, '05-dialogo');
  await en(page, 130, 470);
  await foto(page, '06-jardin');
  await en(page, 416, 576, 'right');
  await foto(page, '07-caseta');
  await boton(page, 'Pausar').tap();
  await foto(page, '08-pausa');
  await quieto(page);
  await page.setViewportSize({ width: 839, height: 412 });
  await en(page, 385, 424, 'right');
  await foto(page, '09-horizontal');
  await en(page, 300, 186);
  await foto(page, '10-pasillo');
});
