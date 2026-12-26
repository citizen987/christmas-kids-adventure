/** Menús, pausa, guardado, idioma y botón Atrás. */
import type { Page } from '@playwright/test';
import { boton, empezar, estado, expect, leerDialogo, test, tocar, SAVE } from './ayudas';

const guardada = (page: Page) => page.evaluate((k) => localStorage.getItem(k), SAVE);

test('empezar: elegir protagonista, cambiar el nombre y volver atrás', async ({ page }) => {
  await page.goto('./?debug');
  await expect(boton(page, 'Continuar')).toHaveCount(0);
  await boton(page, 'Nueva partida').tap();
  const name = page.getByLabel('Tu nombre');
  await expect(name).toHaveValue('Aleix');
  await page.getByTestId('hero-nora').tap();
  await expect(name).toHaveValue('Nora');
  await name.fill('<b>Estrella</b>');
  await page.getByTestId('hero-aleix').tap();
  await expect(name).toHaveValue('<b>Estrella</b>'.slice(0, 12));
  await boton(page, 'Volver').tap();
  expect(await guardada(page)).toBeNull();
});

test('pausa: congela, reanuda, sale y continúa donde estaba', async ({ page }) => {
  await empezar(page);
  await tocar(page, { x: 140, y: 176 });
  await boton(page, 'Pausar').tap();
  await expect(page.getByTestId('pause')).toContainText('1 / 13');
  await page.touchscreen.tap(30, 300);
  await expect.poll(async () => (await estado(page)).pos).toEqual({ x: 140, y: 176 });
  await boton(page, 'Reanudar').tap();
  await expect(page.getByTestId('pause')).toHaveCount(0);

  await boton(page, 'Pausar').tap();
  await boton(page, 'Salir').tap();
  await expect(page.locator('canvas:not(.dibujo)')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('menu')).toContainText('Nora · Estancias: 1 de 13');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  expect((await estado(page)).pos).toEqual({ x: 140, y: 176 });
});

test('reiniciar pide confirmación y conserva protagonista y nombre', async ({ page }) => {
  await empezar(page, 'nora', 'Copo');
  await tocar(page, { x: 140, y: 176 });
  await boton(page, 'Pausar').tap();
  await boton(page, 'Reiniciar').tap();
  await boton(page, 'Cancelar').tap();
  await expect(page.getByTestId('pause')).toBeVisible();
  expect((await estado(page)).pos).toEqual({ x: 140, y: 176 });
  await boton(page, 'Reiniciar').tap();
  await boton(page, 'Sí, reiniciar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  expect(await estado(page)).toMatchObject({ hero: 'nora', heroName: 'Copo', pos: { x: 100, y: 166 } });
});

test('al cambiar de aplicación se pausa y se guarda', async ({ page }) => {
  await empezar(page);
  await tocar(page, { x: 140, y: 176 });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByTestId('pause')).toBeVisible();
  expect(JSON.parse((await guardada(page))!).pos).toEqual({ x: 140, y: 176 });
});

test('borrar o sustituir una partida pide confirmación', async ({ page }) => {
  await empezar(page);
  await page.goto('./?debug');
  const antes = await guardada(page);
  await boton(page, 'Nueva partida').tap();
  await boton(page, 'Cancelar').tap();
  await expect(boton(page, 'Continuar')).toBeVisible();
  await boton(page, 'Nueva partida').tap();
  await boton(page, 'Sí, partida nueva').tap();
  await boton(page, 'Volver').tap();
  expect(await guardada(page)).toBe(antes);

  await boton(page, 'Ajustes').tap();
  await boton(page, 'Borrar partida').tap();
  await boton(page, 'Cancelar').tap();
  expect(await guardada(page)).toBe(antes);
  await boton(page, 'Borrar partida').tap();
  await boton(page, 'Sí, borrar').tap();
  expect(await guardada(page)).toBeNull();
  await boton(page, 'Volver').tap();
  await expect(boton(page, 'Continuar')).toHaveCount(0);
});

test('los ajustes se recuerdan', async ({ page }) => {
  await page.goto('./');
  await boton(page, 'Ajustes').tap();
  await boton(page, 'Grande').tap();
  await boton(page, 'Rápida').tap();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-text', 'grande');
  await boton(page, 'Ajustes').tap();
  await expect(boton(page, 'Rápida')).toHaveAttribute('aria-pressed', 'true');
});

test('el botón Atrás del móvil abre la pausa, cierra lo que haya abierto y no se sale del juego', async ({ page }) => {
  const atras = () => page.evaluate(() => history.back());
  const paginas = () => page.evaluate(() => (history.state as { depth?: number } | null)?.depth ?? 0);
  await page.goto('./');
  await boton(page, 'Ajustes').tap();
  await atras();
  await expect(page.getByTestId('menu')).toBeVisible();
  await boton(page, 'Nueva partida').tap();
  await atras();
  await expect(page.getByTestId('menu')).toBeVisible();
  // En el menú no queda nada que cerrar: ahí Atrás sale, como en cualquier página.
  await expect.poll(paginas).toBe(0);

  await empezar(page);
  await atras();
  await expect(page.getByTestId('pause')).toBeVisible();
  // Otra vez, sin tocar nada entre medias.
  await atras();
  await expect(page.getByTestId('pause')).toHaveCount(0);
  await expect(page.getByTestId('hud')).toBeVisible();
  await atras();
  await boton(page, 'Reiniciar').tap();
  await atras();
  await expect(page.getByTestId('confirm')).toHaveCount(0);
  await expect(page.getByTestId('pause')).toBeVisible();
  await boton(page, 'Salir').tap();
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect.poll(paginas).toBe(0);
  // Al recargar en plena partida se vuelve al menú, sin páginas de sobra.
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect.poll(paginas).toBe(0);
});

test('Atrás en mitad de una conversación la deja esperando', async ({ page }) => {
  await empezar(page);
  const { x, y } = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'aleix')!;
  await tocar(page, { x, y: y - 10 });
  await expect(page.getByTestId('dialog')).toBeVisible();
  await page.evaluate(() => history.back());
  await expect(page.getByTestId('pause')).toBeVisible();
  await boton(page, 'Reanudar').tap();
  await leerDialogo(page);
});

test('una partida dañada avisa y deja empezar otra', async ({ page }) => {
  await page.goto('./');
  await page.evaluate((k) => localStorage.setItem(k, '{"version":1,'), SAVE);
  await page.reload();
  await expect(page.getByTestId('menu')).toContainText('dañada');
  await expect(boton(page, 'Continuar')).toHaveCount(0);
  await empezar(page);
});

test('una partida de la versión anterior se puede continuar', async ({ page }) => {
  await page.goto('./?debug');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 1, hero: 'nora', heroName: 'Copo', pos: { x: 14, y: 40 }, facing: 'down',
    visitedRooms: ['dorm_ninos', 'salon'], talks: { zuco: 1 }, taken: ['galleta'], inventory: ['galleta'], finished: false,
  })), SAVE);
  await page.reload();
  await expect(page.getByTestId('menu')).toContainText('Copo · Estancias: 2 de 13');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(1);
  expect(await estado(page)).toMatchObject({ pos: { x: 100, y: 166 }, talks: { zuco: 1 } });
});

test('girar el móvil no rompe el juego', async ({ page }) => {
  await empezar(page);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expect.poll(async () => {
    const box = (await page.locator('.escenario canvas').boundingBox())!;
    return box.width >= height && box.height >= width && box.width < height + 8 && box.height < width + 8;
  }).toBe(true);
  await tocar(page, { x: 140, y: 176 });
  expect((await estado(page)).pos).toEqual({ x: 140, y: 176 });
});

for (const [locale, language, start, room, change] of [
  ['ca-ES', 'ca', 'Partida nova', 'Habitació dels nens', 'Configuració'],
  ['en-GB', 'en', 'New game', "Kids' bedroom", 'Settings'],
]) {
  test.describe(`móvil en ${language}`, () => {
    test.use({ locale });
    test('se juega en su idioma y se puede cambiar', async ({ page }) => {
      await page.goto('./?debug=4');
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await boton(page, start).tap();
      await page.locator('button[type=submit]').tap();
      await expect(page.getByTestId('room')).toHaveText(room);
      await page.goto('./');
      await boton(page, change).tap();
      await boton(page, 'Castellano').tap();
      await expect(page.getByTestId('settings')).toContainText('Ajustes');
      await page.reload();
      await expect(boton(page, 'Nueva partida')).toBeVisible();
    });
  });
}
