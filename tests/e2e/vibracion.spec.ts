/** Lo que se nota en la mano: qué vibra, qué no, su ajuste y los móviles que no pueden. */
import type { Page } from '@playwright/test';
import { boton, continuar, expect, leerDialogo, quieto, test } from './ayudas';

const vibrado = (page: Page) => page.evaluate(() => window.__juego.vibrations());
/** Las órdenes que recibe el motor del móvil, tal cual. */
const espiar = (page: Page) => page.addInitScript(() => {
  const log: number[][] = [];
  Object.assign(window, { __motor: log });
  Object.defineProperty(navigator, 'vibrate', { value: (p: number | number[]) => { log.push([p].flat()); return true; } });
});
const motor = (page: Page) => page.evaluate(() => (window as unknown as { __motor: number[][] }).__motor);

/** Toca un punto del escenario con la vista quieta. */
async function dedo(page: Page, p: { x: number; y: number }) {
  await page.waitForTimeout(600);
  const at = (await page.evaluate((p) => window.__juego.screenOf(p), p))!;
  await page.touchscreen.tap(at.x, at.y);
}

test('la vibración se elige, se nota al elegirla y se recuerda', async ({ page }) => {
  await espiar(page);
  await page.goto('./?debug');
  await boton(page, 'Ajustes').tap();
  expect(await vibrado(page)).toEqual(['boton']);
  const normal = (await motor(page))[0][0];
  await page.waitForTimeout(150);
  await page.getByTestId('volume-vibration').tap();
  await expect(boton(page, 'Vibración: Suave')).toBeVisible();
  await expect(page.getByTestId('vibration-advice')).toBeVisible();
  await page.getByTestId('vibration-advice').tap();
  await expect(page.getByTestId('vibration-advice')).toBeHidden();
  await expect(boton(page, 'Castellano')).toHaveAttribute('aria-pressed', 'true');
  // La muestra, y no el roce del propio botón.
  expect(await vibrado(page)).toEqual(['boton', 'muestra']);
  await page.waitForTimeout(300);
  await boton(page, 'Grande').tap();
  expect((await motor(page)).at(-1)![0]).toBeLessThan(normal);
  await page.getByTestId('volume-vibration').tap();
  await expect(boton(page, 'Vibración: No')).toBeVisible();
  await expect(page.getByTestId('vibration-advice')).toBeHidden();
  const antes = (await vibrado(page)).length;
  await boton(page, 'Volver').tap();
  await boton(page, 'Ajustes').tap();
  await expect(boton(page, 'Vibración: No')).toBeVisible();
  expect(await vibrado(page)).toHaveLength(antes);
  await page.reload();
  await boton(page, 'Ajustes').tap();
  await expect(boton(page, 'Vibración: No')).toBeVisible();
  expect(await vibrado(page)).toEqual([]);
});

test('vibra lo que contesta, no el suelo ni los pasos ni las frases, y sin sonido también', async ({ page }) => {
  await continuar(page, { at: [216, 290], room: 'salon' });
  await boton(page, 'Pausar').tap();
  await page.getByTestId('volume-sound').tap();
  await page.getByTestId('volume-sound').tap();
  await expect(boton(page, 'Sonidos: No')).toBeVisible();
  await boton(page, 'Reanudar').tap();
  const antes = await vibrado(page);
  await dedo(page, { x: 200, y: 300 });
  await quieto(page);
  expect(await vibrado(page)).toEqual(antes);
  const { x, y } = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'roman')!;
  await dedo(page, { x, y: y - 14 });
  await leerDialogo(page);
  expect((await vibrado(page)).slice(antes.length)).toEqual(['contesta']);
});

test('acertar con un objeto se nota, y conseguir algo también', async ({ page }) => {
  await continuar(page, { at: [106, 452], room: 'bano', inventory: ['baston'] });
  await page.getByTestId('inventory').getByRole('button').tap();
  await dedo(page, await page.evaluate(() => window.__juego.furniture('banera')[0]));
  await leerDialogo(page);
  expect(await vibrado(page)).toEqual(expect.arrayContaining(['sacar', 'contesta', 'encaja']));
  // El regalo ha quedado a la vista: se coge.
  await page.waitForTimeout(600);
  const antes = (await vibrado(page)).length;
  await dedo(page, await page.evaluate(() => window.__juego.items().find((i) => i.id === 'regalo_morado')!));
  await leerDialogo(page);
  await expect.poll(async () => (await vibrado(page)).slice(antes)).toContain('tesoro');
});

test('donde no se puede vibrar no se ofrece, y se juega igual', async ({ page }) => {
  // Como en un iPhone.
  await page.addInitScript(() => { delete (Navigator.prototype as Partial<Navigator>).vibrate; });
  await page.goto('./?debug');
  await boton(page, 'Ajustes').tap();
  await expect(page.getByTestId('volume-sound')).toBeVisible();
  await expect(page.getByTestId('volume-vibration')).toHaveCount(0);
  await boton(page, 'Volver').tap();
  expect(await vibrado(page)).toEqual([]);
});
