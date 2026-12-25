import type { Page } from '@playwright/test';
import { boton, empezar, estado, expect, hablar, leerDialogo, quieto, test, tocar } from './ayudas';

const SAVE = 'christmas-kids-adventure:partida';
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

test('el nombre elegido sale en los diálogos y el otro niño es un personaje', async ({ page }) => {
  await empezar(page, 'aleix', 'Lucero');
  const kid = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'nora')!;
  await tocar(page, { x: kid.x, y: kid.y - 10 });
  const dialog = page.getByTestId('dialog');
  await expect(dialog).toContainText('Nora');
  await expect(dialog).toContainText('Lucero');
  await leerDialogo(page);
  expect((await estado(page)).talks).toEqual({ nora: 1 });
});

test('pausa: congela, reanuda, sale y continúa donde estaba', async ({ page }) => {
  await empezar(page);
  await tocar(page, { x: 120, y: 270 });
  await boton(page, 'Pausar').tap();
  await expect(page.getByTestId('pause')).toContainText('1 / 18');
  await page.touchscreen.tap(30, 300);
  await expect.poll(async () => (await estado(page)).pos).toEqual({ x: 120, y: 270 });
  await boton(page, 'Reanudar').tap();
  await expect(page.getByTestId('pause')).toHaveCount(0);

  await boton(page, 'Pausar').tap();
  await boton(page, 'Salir').tap();
  await expect(page.locator('canvas:not(.dibujo)')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('menu')).toContainText('Nora · Estancias: 1 de 18');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  expect((await estado(page)).pos).toEqual({ x: 120, y: 270 });
});

test('reiniciar pide confirmación y conserva protagonista y nombre', async ({ page }) => {
  await empezar(page, 'nora', 'Copo');
  await tocar(page, { x: 120, y: 270 });
  await boton(page, 'Pausar').tap();
  await boton(page, 'Reiniciar').tap();
  await boton(page, 'Cancelar').tap();
  await expect(page.getByTestId('pause')).toBeVisible();
  expect((await estado(page)).pos).toEqual({ x: 120, y: 270 });
  await boton(page, 'Reiniciar').tap();
  await boton(page, 'Sí, reiniciar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  expect(await estado(page)).toMatchObject({ hero: 'nora', heroName: 'Copo', pos: { x: 160, y: 266 } });
});

test('al cambiar de aplicación se pausa y se guarda', async ({ page }) => {
  await empezar(page);
  await tocar(page, { x: 120, y: 270 });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByTestId('pause')).toBeVisible();
  expect(JSON.parse((await guardada(page))!).pos).toEqual({ x: 120, y: 270 });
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
  await expect(page.getByTestId('menu')).toContainText('Copo · Estancias: 2 de 18');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(1);
  expect(await estado(page)).toMatchObject({ pos: { x: 160, y: 266 }, talks: { zuco: 1 } });
});

test('girar el móvil no rompe el juego', async ({ page }) => {
  await empezar(page);
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expect.poll(async () => {
    const box = (await page.locator('.escenario canvas').boundingBox())!;
    return box.width >= height && box.height >= width && box.width < height + 8 && box.height < width + 8;
  }).toBe(true);
  await tocar(page, { x: 120, y: 270 });
  expect((await estado(page)).pos).toEqual({ x: 120, y: 270 });
});

test('partida completa solo con toques: todo el escenario y todos los personajes', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('./');
  await boton(page, 'Ajustes').tap();
  await boton(page, 'Rápida').tap();
  await empezar(page);
  await hablar(page, 'aleix');
  await hablar(page, 'livia');
  const paseo = { dorm_abuelos: [600, 250], dorm_tios: [740, 285], cuarto_perros: [150, 405], aseo: [170, 540], bano: [350, 530], despacho: [540, 520] };
  for (const [x, y] of Object.values(paseo)) await tocar(page, { x, y });
  expect((await estado(page)).visitedRooms).toEqual(expect.arrayContaining(Object.keys(paseo)));
  await hablar(page, 'sira');
  await hablar(page, 'roman');
  await hablar(page, 'damian');
  await hablar(page, 'elisa');
  await tocar(page, { x: 770, y: 700 });
  await expect(page.getByTestId('toast')).toContainText('Galleta de jengibre');
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(1);
  await hablar(page, 'zuco');
  await hablar(page, 'siro');
  await hablar(page, 'bruno');
  await tocar(page, { x: 320, y: 1400 });
  await expect(page.getByTestId('message')).toHaveCount(0);
  await hablar(page, 'peluson');
  await expect(page.getByTestId('message')).toContainText('¡Lo has recorrido todo!');
  await boton(page, 'Seguir paseando').tap();
  await quieto(page);
  const state = await estado(page);
  expect(state.finished).toBe(true);
  expect(state.visitedRooms).toHaveLength(18);
  expect(Object.keys(state.talks)).toHaveLength(10);
});
