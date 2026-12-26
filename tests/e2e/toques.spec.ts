/** Todo lo que se toca contesta al momento, antes de que el protagonista llegue: personas, perros, objetos y muebles. */
import type { Page } from '@playwright/test';
import { continuar, expect, quieto, test } from './ayudas';

/** Toca un punto sin esperar a nada, y apunta qué pasa en cada fotograma hasta que el protagonista se para o empieza un diálogo. */
async function tocarYMirar(page: Page, p: { x: number; y: number }, id: string) {
  // La vista tiene que estar quieta para acertar.
  await page.waitForTimeout(600);
  const at = (await page.evaluate((p) => window.__juego.screenOf(p), p))!;
  const seen = page.evaluate((id) => new Promise<{ hopped: boolean; chosen: boolean; lit: boolean; facing: string[]; sounds: string[] }>((done) => {
    const before = window.__juego.sounds().length;
    const log = { hopped: false, chosen: false, lit: false, facing: new Set<string>() };
    const until = performance.now() + 1500;
    const look = () => {
      const talking = !!document.querySelector('[data-testid=dialog]');
      if (!talking) {
        log.hopped ||= window.__juego.hopping(id);
        log.chosen ||= window.__juego.heading()?.id === id;
        log.lit ||= window.__juego.lit();
        log.facing.add(window.__juego.facing(id) ?? '');
      }
      if (talking || performance.now() > until) done({ ...log, facing: [...log.facing], sounds: window.__juego.sounds().slice(before) });
      else requestAnimationFrame(look);
    };
    look();
  }), id);
  await page.touchscreen.tap(at.x, at.y);
  return seen;
}
const quien = async (page: Page, id: string) => (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === id)!;

test('quien se toca da un saltito, saluda con su voz y mira al protagonista mientras llega', async ({ page }) => {
  await continuar(page, { at: [216, 290], room: 'salon' });
  const { x, y } = await quien(page, 'roman');
  const seen = await tocarYMirar(page, { x, y: y - 14 }, 'roman');
  expect(seen).toMatchObject({ hopped: true, chosen: true, lit: true });
  expect(seen.facing).toContain('right');
  expect(seen.sounds).toContain('voz_roman');
  await expect(page.getByTestId('dialog')).toBeVisible();
  expect(await page.evaluate(() => window.__juego.heading())).toBeNull();
});

test('tocar el bocadillo es tocar a quien lo lleva', async ({ page }) => {
  await continuar(page, { at: [216, 290], room: 'salon' });
  const { x, y } = await quien(page, 'roman');
  expect(await tocarYMirar(page, { x, y: y - 48 }, 'roman')).toMatchObject({ hopped: true, chosen: true, lit: true });
});

test('tocar justo al lado de alguien es tocarlo; más allá, el suelo', async ({ page }) => {
  await continuar(page, { at: [216, 290], room: 'salon' });
  const { x, y } = await quien(page, 'roman');
  const floor = await page.evaluate((p) => window.__juego.screenOf(p)!, { x: x - 32, y: y + 4 });
  await page.touchscreen.tap(floor.x, floor.y);
  expect(await page.evaluate(() => window.__juego.heading()?.kind)).toBe('floor');
  await quieto(page);
  expect(await tocarYMirar(page, { x: x - 17, y: y - 16 }, 'roman')).toMatchObject({ hopped: true, chosen: true, lit: true });
});

test('el círculo del suelo señala adónde se va, y se quita al llegar', async ({ page }) => {
  await continuar(page, { at: [216, 290], room: 'salon' });
  await page.waitForTimeout(600);
  const mark = () => page.evaluate(() => window.__juego.mark());
  const tap = async (p: { x: number; y: number }) => {
    const at = await page.evaluate((p) => window.__juego.screenOf(p)!, p);
    await page.touchscreen.tap(at.x, at.y);
  };
  expect(await mark()).toBeNull();
  await tap({ x: 262, y: 312 });
  const at = (await mark())!;
  expect(Math.hypot(at.x - 262, at.y - 312)).toBeLessThan(6);
  await quieto(page);
  await expect.poll(mark).toBeNull();
  // Lo que se ilumina no la necesita.
  await page.waitForTimeout(600);
  const { x, y } = await quien(page, 'roman');
  await tap({ x, y: y - 14 });
  expect(await mark()).toBeNull();
});

test('si se cambia de idea, vuelve a mirar de frente', async ({ page }) => {
  await continuar(page, { at: [250, 330], room: 'salon' });
  await page.waitForTimeout(600);
  const { x, y } = await quien(page, 'roman');
  const screen = (p: { x: number; y: number }) => page.evaluate((p) => window.__juego.screenOf(p)!, p);
  const who = await screen({ x, y: y - 14 });
  const facing = () => page.evaluate(() => window.__juego.facing('roman'));
  await page.touchscreen.tap(who.x, who.y);
  await expect.poll(facing, { intervals: [30] }).toBe('right');
  // La vista ya se ha movido con el protagonista.
  const floor = await screen({ x: 222, y: 312 });
  await page.touchscreen.tap(floor.x, floor.y);
  expect(await page.evaluate(() => window.__juego.heading()?.kind)).toBe('floor');
  await expect.poll(facing).toBe('down');
  await quieto(page);
  await expect(page.getByTestId('dialog')).toBeHidden();
});

test('Siro dormido ronca y no se vuelve', async ({ page }) => {
  await continuar(page, { at: [380, 720], room: 'piscina' });
  const { x, y } = await quien(page, 'siro');
  const seen = await tocarYMirar(page, { x, y: y - 8 }, 'siro');
  expect(seen).toMatchObject({ hopped: true, chosen: true, lit: true, facing: ['down'] });
  expect(seen.sounds).toContain('ronquido');
});

test('tocar al protagonista le hace saludar, sin andar', async ({ page }) => {
  await continuar(page, { at: [240, 330], room: 'salon' });
  const seen = await tocarYMirar(page, { x: 240, y: 316 }, 'nora');
  expect(seen.hopped).toBe(true);
  expect(seen.sounds).toContain('voz_nora');
  expect(await page.evaluate(() => window.__juego.state()!.pos)).toEqual({ x: 240, y: 330 });
});

test('con menos movimiento nadie salta, pero contesta y mira', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await continuar(page, { at: [216, 290], room: 'salon' });
  const { x, y } = await quien(page, 'roman');
  const seen = await tocarYMirar(page, { x, y: y - 14 }, 'roman');
  expect(seen).toMatchObject({ hopped: false, chosen: true, lit: true });
  expect(seen.facing).toContain('right');
  expect(seen.sounds).toContain('voz_roman');
});

for (const type of ['nota', 'reloj']) {
  // La nota va pintada en el fondo; el reloj, no.
  test(`un mueble contesta al dedo antes de llegar: ${type}`, async ({ page }) => {
    await continuar(page, { at: [180, 330], room: 'salon' });
    const at = (await page.evaluate((t) => window.__juego.furniture(t), type))[0];
    const seen = await tocarYMirar(page, at, type);
    expect(seen.lit).toBe(true);
    expect(seen.sounds).toContain('toque');
    await expect(page.getByTestId('dialog')).toBeVisible();
    expect(await page.evaluate(() => window.__juego.lit())).toBe(false);
  });
}
