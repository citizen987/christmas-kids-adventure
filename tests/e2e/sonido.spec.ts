/** Lo que suena: interfaz, mundo y música. */
import { boton, empezar, expect, hablar, test, tocar } from './ayudas';

test('la interfaz suena, y el volumen se elige y se recuerda', async ({ page }) => {
  await page.goto('./?debug=4');
  const suena = (last: string[]) => expect.poll(() => page.evaluate((n) => window.__juego.sounds().slice(n ? -n : 0), last.length)).toEqual(last);
  await boton(page, 'Ajustes').tap();
  await suena(['boton']);
  await expect(boton(page, 'Sonidos: Normal')).toBeVisible();
  await page.getByTestId('volume-sound').tap();
  await expect(boton(page, 'Sonidos: Suave')).toBeVisible();
  await suena(['boton', 'campana']);
  await boton(page, 'Volver').tap();
  await suena(['campana', 'volver']);
  await boton(page, 'Nueva partida').tap();
  await suena(['volver', 'principal']);
  // Dos sonidos iguales casi a la vez suenan como uno, y ningún dedo es tan rápido como esta prueba.
  await page.waitForTimeout(100);
  await boton(page, '¡A jugar!').tap();
  await suena(['principal', 'principal']);
  await expect(page.getByTestId('room')).not.toBeEmpty();
  await hablar(page, 'nora');
  await expect.poll(() => page.evaluate(() => window.__juego.sounds())).toEqual(expect.arrayContaining(['carta', 'pasar']));
  await boton(page, 'Pausar').tap();
  await suena(['pausa']);

  // También desde la pausa. En silencio no suena nada, y sigue así al volver.
  await page.getByTestId('volume-sound').tap();
  await expect(boton(page, 'Sonidos: No')).toBeVisible();
  await boton(page, 'Reanudar').tap();
  await page.waitForTimeout(200);
  await suena(['pausa']);
  await page.reload();
  await boton(page, 'Ajustes').tap();
  await expect(boton(page, 'Sonidos: No')).toBeVisible();
  await page.waitForTimeout(200);
  await suena([]);
});

test('el mundo suena: pasos, puerta, ambientes, voces y perros', async ({ page }) => {
  await empezar(page);
  // A velocidad normal: con la de las pruebas, un paseo corto acaba antes del primer paso.
  await page.goto('./?debug');
  await boton(page, 'Continuar').tap();
  await expect(page.getByTestId('room')).not.toBeEmpty();
  const oido = () => page.evaluate(() => window.__juego.sounds());
  const ambiente = () => page.evaluate(() => window.__juego.around().sort());
  await tocar(page, { x: 140, y: 176 });
  expect(await oido()).toContain('paso_blando');
  await tocar(page, { x: 180, y: 290 });
  expect(await oido()).toContain('paso_madera');
  await expect.poll(ambiente).toEqual(expect.arrayContaining(['fuego', 'tictac']));
  // En la pausa se calla todo, y al volver sigue.
  await boton(page, 'Pausar').tap();
  await expect.poll(ambiente).toEqual([]);
  await boton(page, 'Reanudar').tap();
  await expect.poll(ambiente).toContain('fuego');
  await hablar(page, 'roman');
  expect(await oido()).toContain('voz_roman');
  await hablar(page, 'zuco');
  expect(await oido()).toContain('ladrido_zuco');
  expect(await oido()).not.toContain('voz_zuco');
  await tocar(page, { x: 317, y: 490 });
  await tocar(page, { x: 312, y: 560 });
  expect(await oido()).toContain('corona');
  await tocar(page, { x: 320, y: 760 });
  await expect.poll(ambiente).toContain('viento');
  expect(await oido()).toContain('paso_nieve');
  await boton(page, 'Pausar').tap();
  await boton(page, 'Salir').tap();
  await expect(page.getByTestId('menu')).toBeVisible();
  await expect.poll(ambiente).toEqual([]);
});

test('la música cambia con el sitio y tiene su propio volumen', async ({ page }) => {
  await page.goto('./?debug=4');
  const pieza = (id: string | null) => expect.poll(() => page.evaluate(() => window.__juego.music())).toBe(id);
  await pieza(null);
  // Sin sonidos también hay música.
  await boton(page, 'Ajustes').tap();
  await pieza('menu');
  await page.getByTestId('volume-sound').tap();
  await page.getByTestId('volume-sound').tap();
  await expect(boton(page, 'Sonidos: No')).toBeVisible();
  await expect(boton(page, 'Música: Normal')).toBeVisible();
  await pieza('menu');
  await boton(page, 'Volver').tap();
  await boton(page, 'Nueva partida').tap();
  await boton(page, '¡A jugar!').tap();
  await expect(page.getByTestId('room')).not.toBeEmpty();
  await pieza('casa');
  await boton(page, 'Pausar').tap();
  await page.getByTestId('volume-music').tap();
  await expect(boton(page, 'Música: Suave')).toBeVisible();
  await pieza('casa');
  await page.getByTestId('volume-music').tap();
  await expect(boton(page, 'Música: No')).toBeVisible();
  await pieza(null);
  await page.getByTestId('volume-music').tap();
  await pieza('casa');
  await boton(page, 'Salir').tap();
  await pieza('menu');
  await boton(page, 'Ajustes').tap();
  await page.getByTestId('volume-music').tap();
  await page.getByTestId('volume-music').tap();
  await page.reload();
  await boton(page, 'Ajustes').tap();
  await expect(boton(page, 'Música: No')).toBeVisible();
  await pieza(null);
});
