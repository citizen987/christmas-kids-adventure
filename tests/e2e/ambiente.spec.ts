/** Lo que se mueve y se ve en el escenario: fuego, sorpresas del jardín, caras y lo que tapa. */
import type { Page } from '@playwright/test';
import { boton, continuar, empezar, expect, hablar, leerDialogo, quieto, test, tocar } from './ayudas';

/** Cuántos dibujos distintos de un mueble se ven en un segundo. */
const dibujos = (page: Page, type: string) => page.evaluate(async (t) => {
  const seen = new Set<number | undefined>();
  for (let i = 0; i < 20; i++) { seen.add(window.__juego.frame(t)); await new Promise((r) => setTimeout(r, 50)); }
  return seen.size;
}, type);
const llamas = (page: Page) => dibujos(page, 'chimenea');

test('el fuego arde también durante un diálogo y se para en la pausa', async ({ page }) => {
  await empezar(page);
  await tocar(page, (await page.evaluate(() => window.__juego.furniture('reloj')))[0]);
  await expect(page.getByTestId('dialog')).toBeVisible();
  expect(await llamas(page)).toBeGreaterThan(2);
  await leerDialogo(page);
  await boton(page, 'Pausar').tap();
  expect(await llamas(page)).toBe(1);
});

test('si el móvil pide menos movimiento, el ambiente se queda quieto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await empezar(page);
  await tocar(page, { x: 140, y: 270 });
  expect(await llamas(page)).toBe(1);
});

test('la espuma de la bañera se mueve hasta que se vacía', async ({ page }) => {
  await continuar(page, { at: [106, 452], room: 'bano' });
  expect(await dibujos(page, 'banera')).toBeGreaterThan(3);
  // Su bucle es más largo que el de los demás
  await expect.poll(() => page.evaluate(() => window.__juego.frame('banera')), { intervals: [50] }).toBeGreaterThan(15);
  await continuar(page, { at: [106, 452], room: 'bano', flags: ['quiere_baston', 'baston_permiso', 'banera_vacia'] });
  expect(await page.evaluate(() => window.__juego.frame('banera'))).toBeUndefined();
});

/** Quita el tapón y cierra el diálogo. */
async function quitarTapon(page: Page) {
  await continuar(page, { at: [106, 452], room: 'bano', flags: ['quiere_baston', 'baston_permiso'], inventory: ['baston'] });
  await page.getByTestId('inventory').getByRole('button').tap();
  await tocar(page, (await page.evaluate(() => window.__juego.furniture('banera')))[0]);
  await leerDialogo(page);
}
const cambiando = (page: Page) => page.evaluate(() => window.__juego.changing());

test('la bañera se vacía a la vista, con su sonido, y se para en la pausa', async ({ page }) => {
  await quitarTapon(page);
  await expect.poll(() => page.evaluate(() => window.__juego.sounds()), { intervals: [30] }).toContain('vaciado');
  await boton(page, 'Pausar').tap();
  await page.waitForTimeout(3500);
  expect(await cambiando(page)).toBe(true);
  await boton(page, 'Reanudar').tap();
  await expect.poll(() => cambiando(page)).toBe(false);
  // Al volver a abrir la partida ya está vacía
  await page.reload();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  expect(await cambiando(page)).toBe(false);
});

test('un toque se salta el vaciado, pero no nada más empezar', async ({ page }) => {
  await quitarTapon(page);
  await expect.poll(() => page.evaluate(() => window.__juego.sounds()), { intervals: [30] }).toContain('vaciado');
  const floor = (await page.evaluate(() => window.__juego.screenOf({ x: 112, y: 425 })))!;
  await page.touchscreen.tap(floor.x, floor.y);
  expect(await cambiando(page)).toBe(true);
  await page.waitForTimeout(1000);
  await page.touchscreen.tap(floor.x, floor.y);
  expect(await cambiando(page)).toBe(false);
});

test('con menos movimiento, la bañera se vacía de golpe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await quitarTapon(page);
  await page.waitForTimeout(200);
  expect(await cambiando(page)).toBe(false);
  expect(await page.evaluate(() => window.__juego.frame('banera'))).toBeUndefined();
});

test('en el jardín, los árboles sueltan su nieve y un pájaro se posa y se va al tocarlo', async ({ page }) => {
  await continuar(page, { at: [270, 800], room: 'jardin' });
  const sounds = () => page.evaluate(() => window.__juego.sounds());
  await expect(page.getByTestId('room')).toHaveText('Jardín');
  const tree = (await page.evaluate(() => window.__juego.screenOf({ x: 326, y: 710 })))!;
  await page.touchscreen.tap(tree.x, tree.y);
  await expect.poll(sounds).toContain('nevada');
  await quieto(page);
  const bird = () => page.evaluate(() => { const at = window.__juego.bird(); return at && window.__juego.screenOf(at); });
  await expect.poll(bird, { timeout: 20_000 }).not.toBeNull();
  const at = (await bird())!;
  await page.touchscreen.tap(at.x, at.y - 6);
  await expect.poll(bird, { intervals: [50] }).toBeNull();
  expect(await sounds()).toContain('aleteo');
});

test('una bola verde corre a esconderse en la cabaña y se hace pasar por cojín', async ({ page }) => {
  await continuar(page, { at: [310, 690], room: 'jardin', speed: 2 });
  const fugitive = () => page.evaluate(() => window.__juego.fugitive());
  const look = () => page.evaluate(() => window.__juego.characters().find((c) => c.id === 'peluson')!.look);
  await expect.poll(fugitive).toEqual({ x: 156, y: 742 });
  await tocar(page, { x: 200, y: 742 });
  await expect.poll(fugitive, { intervals: [50] }).toBeNull();
  expect(await page.evaluate(() => window.__juego.sounds())).toContain('correteo');
  expect(await look()).toBe('peluson_cojin');
  await tocar(page, { x: 104, y: 690 });
  await quieto(page);
  await hablar(page, 'peluson');
  await expect.poll(look).not.toBe('peluson_cojin');
});

test('con menos movimiento no hay bola: el Pelusón está en su sitio, de cojín', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await continuar(page, { at: [310, 690], room: 'jardin', speed: 4 });
  const fugitive = () => page.evaluate(() => window.__juego.fugitive());
  expect(await fugitive()).toBeNull();
  await tocar(page, { x: 200, y: 742 });
  expect(await fugitive()).toBeNull();
  expect(await page.evaluate(() => window.__juego.sounds())).not.toContain('correteo');
  expect(await page.evaluate(() => window.__juego.characters().find((c) => c.id === 'peluson'))).toMatchObject({ x: 106, y: 644, look: 'peluson_cojin' });
});

for (const [type, room, behind, away] of [['abeto_grande', 'jardin', [502, 822], [440, 850]], ['perchero', 'recibidor', [298, 390], [316, 440]]] as const) {
  test(`detrás de un mueble alto se ve al protagonista: ${type}`, async ({ page }) => {
    await continuar(page, { at: [...behind], room, speed: 4 });
    const alpha = () => page.evaluate((t) => Math.min(...window.__juego.alphas(t)), type);
    await expect.poll(alpha).toBeCloseTo(0.45);
    await tocar(page, { x: away[0], y: away[1] });
    await expect.poll(alpha).toBe(1);
  });
}

test('con menos movimiento, lo que tapa al protagonista cambia sin fundido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await continuar(page, { at: [298, 390], room: 'recibidor', speed: 4 });
  const alpha = () => page.evaluate(() => window.__juego.alphas('perchero')[0]);
  await expect.poll(alpha).toBeCloseTo(0.45);
  // Se apunta la opacidad en cada fotograma mientras sale de detrás.
  const levels = page.evaluate(() => new Promise<number[]>((done) => {
    const seen = new Set<number>();
    const look = () => {
      const now = window.__juego.alphas('perchero')[0];
      seen.add(Math.round(now * 100));
      if (now === 1) done([...seen]);
      else requestAnimationFrame(look);
    };
    look();
  }));
  await tocar(page, { x: 316, y: 440 });
  expect(await levels).toEqual([45, 100]);
});

test('el retrato cambia de cara con la frase', async ({ page }) => {
  await empezar(page);
  const who = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === 'aleix')!;
  await tocar(page, { x: who.x, y: who.y - 10 });
  const stamp = page.locator('.retrato');
  const picture = () => stamp.locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await expect(stamp).toHaveAttribute('data-cara', 'preocupado');
  const before = await picture();
  await page.waitForTimeout(350);
  await page.getByTestId('dialog').tap();
  await page.waitForTimeout(350);
  await page.getByTestId('dialog').tap();
  await expect(stamp).toHaveAttribute('data-cara', 'sorprendido');
  await expect.poll(picture).not.toBe(before);
});

test('quien ha hablado se queda mirando al protagonista y, cuando se va, vuelve a mirar de frente', async ({ page }) => {
  await empezar(page);
  const facing = () => page.evaluate(() => window.__juego.facing('aleix'));
  expect(await facing()).toBe('down');
  await hablar(page, 'aleix');
  expect(await facing()).not.toBe('down');
  await page.waitForTimeout(500);
  expect(await facing()).not.toBe('down');
  await tocar(page, { x: 60, y: 200 });
  await expect.poll(facing).toBe('down');
});

for (const calma of [false, true]) {
  test(`por la piscina helada se patina${calma ? ', también con menos movimiento,' : ''} y se para donde se toca`, async ({ page }) => {
    if (calma) await page.emulateMedia({ reducedMotion: 'reduce' });
    await continuar(page, { at: [430, 740], room: 'piscina' });
    const skating = () => page.evaluate(() => window.__juego.skating());
    expect(await skating()).toBe(false);
    const at = (await page.evaluate(() => window.__juego.screenOf({ x: 470, y: 706 })))!;
    await page.touchscreen.tap(at.x, at.y);
    await expect.poll(skating, { intervals: [30] }).toBe(true);
    await quieto(page);
    await expect.poll(skating).toBe(false);
    const { pos } = (await page.evaluate(() => window.__juego.state()))!;
    expect(Math.hypot(pos.x - 470, pos.y - 706)).toBeLessThan(2);
    expect(await page.evaluate(() => window.__juego.sounds())).toContain('paso_hielo');
    // Fuera del hielo se anda.
    await tocar(page, { x: 316, y: 690 });
    expect(await skating()).toBe(false);
  });
}

test('patinando se despierta a Siro con su pelota y se coge el regalo azul', async ({ page }) => {
  await continuar(page, { at: [450, 735], room: 'piscina', inventory: ['pelota'] });
  await page.getByTestId('inventory').getByRole('button').tap();
  await hablar(page, 'siro');
  expect((await page.evaluate(() => window.__juego.state()))!.flags).toContain('siro_se_despierta');
  await page.waitForTimeout(1200);
  const gift = (await page.evaluate(() => window.__juego.items())).find((i) => i.id === 'regalo_azul')!;
  await tocar(page, { x: gift.x, y: gift.y - 6 });
  await leerDialogo(page);
  expect((await page.evaluate(() => window.__juego.state()))!.inventory).toContain('regalo_azul');
});
