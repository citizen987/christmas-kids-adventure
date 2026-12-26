/** La partida entera, de principio a fin, solo con toques. */
import { boton, cabe, empezar, estado, expect, hablar, leerDialogo, quieto, test, tocar } from './ayudas';

test('partida completa solo con toques: todo el escenario y todos los personajes', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('./');
  await boton(page, 'Ajustes').tap();
  await boton(page, 'Rápida').tap();
  await empezar(page);
  await hablar(page, 'aleix');
  await hablar(page, 'livia');
  const paseo = { dorm_abuelos: [330, 176], dorm_tios: [430, 180], bano: [112, 430] };
  for (const [x, y] of Object.values(paseo)) await tocar(page, { x, y });
  expect((await estado(page)).visitedRooms).toEqual(expect.arrayContaining(Object.keys(paseo)));
  const coger = async (id: string) => {
    await tocar(page, await page.evaluate((id) => { const i = window.__juego.items().find((i) => i.id === id)!; return { x: i.x, y: i.y - 8 }; }, id));
    await leerDialogo(page);
  };
  const banera = async () => {
    await tocar(page, (await page.evaluate(() => window.__juego.furniture('banera')))[0]);
    await leerDialogo(page);
    // Se vacía a la vista
    await expect.poll(() => page.evaluate(() => window.__juego.changing())).toBe(false);
  };
  await banera();
  await hablar(page, 'sira');
  await hablar(page, 'roman');
  // Con permiso, el bastón se coge sin más.
  await tocar(page, await page.evaluate(() => { const i = window.__juego.items().find((i) => i.id === 'baston')!; return { x: i.x, y: i.y - 8 }; }));
  await expect(page.getByTestId('toast')).toContainText('Bastón de Román');
  await tocar(page, { x: 112, y: 430 });
  await page.getByTestId('inventory').getByRole('button').tap();
  await banera();
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(0);
  await coger('regalo_morado');
  await expect(page.getByTestId('collections')).toContainText('1/4');
  const [note] = await page.evaluate(() => window.__juego.furniture('nota'));
  await tocar(page, note);
  await leerDialogo(page);
  await hablar(page, 'damian');
  await hablar(page, 'elisa');
  // Sin permiso, la galleta se queda en la mesa.
  const galleta = { x: 460, y: 430 };
  await tocar(page, galleta);
  await leerDialogo(page);
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(0);
  await hablar(page, 'zuco');
  await hablar(page, 'elisa');
  await tocar(page, galleta);
  await expect(page.getByTestId('toast')).toContainText('Galleta de jengibre');
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(1);
  await page.getByTestId('inventory').getByRole('button').tap();
  await hablar(page, 'zuco');
  await page.waitForTimeout(1200);
  await coger('regalo_rojo');
  await expect(page.getByTestId('collections')).toContainText('2/4');
  await hablar(page, 'siro');
  await coger('pelota');
  await tocar(page, { x: 392, y: 690 });
  await page.getByTestId('inventory').getByRole('button').tap();
  await hablar(page, 'siro');
  await page.waitForTimeout(1500);
  await coger('regalo_azul');
  await expect(page.getByTestId('collections')).toContainText('3/4');
  await hablar(page, 'bruno');
  await hablar(page, 'damian');
  await hablar(page, 'sira');
  await tocar(page, await page.evaluate(() => { const i = window.__juego.items().find((i) => i.id === 'bufanda')!; return { x: i.x, y: i.y - 8 }; }));
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(2);
  // Primero la zanahoria, tocando al muñeco; luego la bufanda, tocando a Bruno.
  await tocar(page, { x: 434, y: 790 });
  await page.getByTestId('inventory').getByRole('button').first().tap();
  const [snowman] = await page.evaluate(() => window.__juego.furniture('muneco_nieve'));
  await tocar(page, snowman);
  await leerDialogo(page);
  await expect(page.getByTestId('inventory').getByRole('button')).toHaveCount(1);
  await page.getByTestId('inventory').getByRole('button').tap();
  await hablar(page, 'bruno');
  await coger('regalo_dorado');
  await expect(page.getByTestId('collections')).toContainText('4/4');
  // El rastro lleva a la cabaña. Tras la confesión, toda la familia está en la mesa.
  await hablar(page, 'peluson');
  await expect(page.getByTestId('message')).toHaveCount(0);
  await tocar(page, { x: 330, y: 344 });
  expect((await estado(page)).seen).toContain('final.a_comer');
  await coger('paquete');
  await page.getByTestId('inventory').getByRole('button').tap();
  await hablar(page, 'peluson');
  await expect(page.getByTestId('message')).toContainText('¡Feliz Navidad!');
  await expect(page.getByTestId('confetti')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__juego.music())).toBe('fiesta');
  await cabe(page, 'message');
  await boton(page, 'Quedarse a la sobremesa').tap();
  await quieto(page);
  const state = await estado(page);
  expect(state.finished).toBe(true);
  expect(state.visitedRooms).toHaveLength(13);
  expect(Object.keys(state.talks)).toHaveLength(10);
});
