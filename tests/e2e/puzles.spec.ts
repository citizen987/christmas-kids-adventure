/** Lo que se hace jugando: objetos, muebles, pistas, la hoja del caso y las colecciones. */
import { boton, continuar, empezar, estado, expect, hablar, leerDialogo, quieto, test, tocar, SAVE } from './ayudas';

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

test('usar un objeto: elegirlo, soltarlo y probarlo con alguien', async ({ page }) => {
  await page.goto('./?debug=4');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 376, y: 434 }, facing: 'right',
    visitedRooms: ['cocina'], talks: {}, taken: ['galleta'], inventory: ['galleta'], seen: [], flags: [], finished: false,
  })), SAVE);
  await page.reload();
  await boton(page, 'Continuar').tap();
  const slot = page.getByTestId('inventory').getByRole('button');
  const toast = page.getByTestId('toast');
  await slot.tap();
  await expect(slot).toHaveAttribute('aria-pressed', 'true');
  await expect(toast).toContainText('Toca a alguien o algo para usarlo.');
  await slot.tap();
  await expect(slot).toHaveAttribute('aria-pressed', 'false');
  await expect(toast).not.toHaveClass(/visible/);
  await slot.tap();
  await hablar(page, 'elisa');
  // Usar algo no es saludar; si no sirve, no se pierde y deja de estar elegido.
  await expect(slot).toHaveAttribute('aria-pressed', 'false');
  expect(await estado(page)).toMatchObject({ talks: {}, inventory: ['galleta'], seen: ['regalo_rojo.galleta_con_elisa'] });

  // Con quien sí sirve cambia el escenario: se aparta y aparece lo que tapaba.
  const zuco = async () => (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'zuco')!;
  const before = await zuco();
  const inWorld = async (id: string) => (await page.evaluate(() => window.__juego.items())).find((i) => i.id === id);
  expect(await inWorld('regalo_rojo')).toBeUndefined();
  await slot.tap();
  await hablar(page, 'zuco');
  expect(await zuco()).not.toMatchObject({ x: before.x });
  await expect(slot).toHaveCount(0);
  await page.waitForTimeout(1200);
  const gift = (await inWorld('regalo_rojo'))!;
  await tocar(page, { x: gift.x, y: gift.y - 8 });
  await leerDialogo(page);
  await expect(toast).toContainText('Regalo rojo');
  await expect(slot).toHaveCount(0);
  await expect(page.getByTestId('collections')).toContainText('1/4');
  await page.reload();
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('collections')).toContainText('1/4');
  await hablar(page, 'zuco');
});

test('la hoja del caso se abre al leer la nota y apunta lo que se descubre', async ({ page }) => {
  await empezar(page);
  await boton(page, 'Pausar').tap();
  await expect(boton(page, 'El caso de los regalos')).toHaveCount(0);
  await boton(page, 'Reanudar').tap();
  await tocar(page, (await page.evaluate(() => window.__juego.furniture('nota')))[0]);
  await leerDialogo(page);
  // Desde el cartelito.
  const sign = boton(page, 'Regalos: 0 / 4');
  await sign.tap();
  const red = page.getByTestId('casefile').locator('[data-item="regalo_rojo"]');
  await expect(red).toContainText('Sin noticias');
  await boton(page, 'Volver').tap();
  await expect(page.getByTestId('casefile')).toHaveCount(0);
  // Se avisa al acabar de hablar, y solo la primera vez.
  const toast = page.getByTestId('toast');
  const noted = 'Apuntado en el caso de los regalos';
  await hablar(page, 'zuco');
  await expect(page.getByTestId('dialog')).toHaveCount(0);
  await expect(toast).toHaveText(noted);
  await expect(toast).toHaveClass(/visible/);
  await expect(toast).not.toHaveClass(/visible/);
  await toast.evaluate((e) => e.replaceChildren());
  await hablar(page, 'zuco');
  await expect(page.getByTestId('dialog')).toHaveCount(0);
  await page.waitForTimeout(300);
  await expect(toast).not.toContainText(noted);
  // Desde la pausa, a la que se vuelve.
  await boton(page, 'Pausar').tap();
  await boton(page, 'El caso de los regalos').tap();
  await expect(red).toContainText('Zuco lo usa de cojín');
  await page.evaluate(() => history.back());
  await boton(page, 'Reanudar').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
});

test('tocar un mueble que tiene algo que decir', async ({ page }) => {
  await empezar(page);
  const [clock] = await page.evaluate(() => window.__juego.furniture('reloj'));
  await tocar(page, clock);
  await expect(page.getByTestId('dialog')).toContainText('Nora');
  await leerDialogo(page);
  const state = await estado(page);
  expect(state.seen).toEqual(['muebles.reloj']);
  expect(state.visitedRooms).toContain('salon');
});

test('el walkie-talkie ayuda cada vez más y señala la puerta', async ({ page }) => {
  await empezar(page);
  const llamar = async (dice: string) => {
    await page.getByTestId('walkie').tap();
    await expect(page.getByTestId('dialog')).toBeVisible();
    await expect(page.getByTestId('walkie')).toBeDisabled();
    await page.waitForTimeout(350);
    await page.getByTestId('dialog').tap();
    await expect(page.getByTestId('dialog')).toContainText(dice);
    await leerDialogo(page);
  };
  // La primera llamada se presenta, y detrás viene el saludo.
  await llamar('Base Litera');
  await llamar('Los detectives empiezan por las pruebas');
  expect(await page.evaluate(() => window.__juego.beacon())).toBeNull();
  await llamar('En el salón hay un papel');
  const at = await page.evaluate(() => window.__juego.beacon());
  expect(at).not.toBeNull();
  await llamar('La nota está en el salón');
  // Se cruza la puerta señalada y, al llegar, se apaga.
  await tocar(page, { x: at!.x, y: at!.y + 30 });
  await expect.poll(() => page.evaluate(() => window.__juego.beacon())).toBeNull();
});

test('si dos muebles están muy juntos, contesta el que se toca', async ({ page }) => {
  await empezar(page);
  for (const type of ['cuadro_perro', 'diana']) {
    const near = (await page.evaluate((type) => window.__juego.furniture(type), type)).find((f) => f.y > 300)!;
    await tocar(page, near);
    await leerDialogo(page);
    expect((await estado(page)).seen.at(-1)).toBe(`muebles.${type}`);
  }
});

test('un objeto del suelo se coge aunque el protagonista lo tape', async ({ page }) => {
  await continuar(page, { at: [256, 145], room: 'dorm_padres', flags: ['fin'], finished: true });
  const tuft = await page.evaluate(() => window.__juego.screenOf({ x: 256, y: 132 })!);
  await page.touchscreen.tap(tuft.x, tuft.y);
  await expect.poll(async () => (await estado(page)).taken).toContain('pelusa_2');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`lo que se coge llega a su hueco (movimiento: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await continuar(page, { at: [316, 140], room: 'dorm_abuelos', flags: ['quiere_baston', 'baston_permiso'], speed: 4 });
    await expect(page.getByTestId('room')).toHaveText('Cuarto de los abuelos');
    const cane = await page.evaluate(() => window.__juego.items().find((i) => i.id === 'baston')!);
    await tocar(page, { x: cane.x, y: cane.y - 8 });
    const slot = page.getByTestId('inventory').getByRole('button');
    await expect(slot).toHaveCount(1);
    // Con menos movimiento no hay vuelo: el objeto está en su hueco desde el principio.
    if (reducedMotion === 'reduce') await expect(page.getByTestId('flight')).toHaveCount(0, { timeout: 1 });
    await expect(slot.locator('canvas')).toBeVisible();
    await expect(page.getByTestId('flight')).toHaveCount(0);
  });
}

test('la última pelusa: el Pelusón hace un Pelusín, que se queda en el comedor', async ({ page }) => {
  await empezar(page);
  await page.goto('./');
  await page.evaluate((k) => {
    const tufts = [2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `pelusa_${n}`);
    const all = ['regalo_rojo', 'regalo_azul', 'regalo_dorado', 'regalo_morado', ...tufts];
    localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)!), inventory: all, taken: all, flags: ['invitado', 'fin'], finished: true }));
  }, SAVE);
  await page.goto('./?debug');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('collections')).toContainText('9/10');
  await quieto(page);
  const last = await page.evaluate(() => window.__juego.items().find((i) => i.id === 'pelusa_1')!);
  await tocar(page, { x: last.x, y: last.y - 8 });
  await expect(page.getByTestId('dialog')).toContainText('¡Diez pelusas!');
  await expect(page.getByTestId('flight')).toHaveCount(0);
  await leerDialogo(page);
  // Tras el diálogo vuela a su cartelito, y desaparece al llegar.
  await expect(page.getByTestId('flight')).toBeVisible();
  await expect(page.getByTestId('flight')).toHaveCount(0);
  await expect(page.getByTestId('collections')).toContainText('10/10');
  await hablar(page, 'peluson');
  await expect.poll(() => page.evaluate(() => window.__juego.furniture('pelusin').length)).toBe(1);
  await tocar(page, (await page.evaluate(() => window.__juego.furniture('pelusin')))[0]);
  await expect(page.getByTestId('dialog')).toContainText('guay');
});
