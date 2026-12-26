/** Ninguna pantalla se desplaza: todo cabe, también en móviles pequeños y con texto grande. */
import { boton, cabe, empezar, expect, test, SAVE, SETTINGS } from './ayudas';

test('la hoja del caso cabe con sus frases más largas en los tres idiomas', async ({ page }, info) => {
  test.skip(info.project.name !== 'vertical', 'el tamaño lo pone la prueba');
  await empezar(page);
  const sizes = [[360, 603], [320, 460], [740, 290]];
  for (const language of ['es', 'ca', 'en']) {
    await page.goto('./');
    await page.evaluate(([save, settings, language]) => {
      const free = ['quiere_arreglar', 'zuco_se_aparta', 'siro_se_despierta', 'con_nariz', 'con_bufanda', 'banera_vacia'];
      localStorage.setItem(save, JSON.stringify({ ...JSON.parse(localStorage.getItem(save)!), seen: ['inicio.nota'], flags: free }));
      localStorage.setItem(settings, JSON.stringify({ ...JSON.parse(localStorage.getItem(settings) ?? '{}'), language, text: 'grande' }));
    }, [SAVE, SETTINGS, language] as const);
    await page.reload();
    await page.locator('.boton.principal').tap();
    await page.getByTestId('collections').getByRole('button').tap();
    await expect(page.locator('[data-status="free"]')).toHaveCount(4);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await cabe(page, 'casefile');
    }
  }
});

// Lo que dejan libre las barras del navegador, de un móvil corriente a uno muy pequeño, de pie y tumbado.
for (const [width, height] of [[360, 603], [375, 548], [320, 460], [740, 290]]) {
  for (const texto of ['Normal', 'Grande']) {
    test(`todas las pantallas caben en ${width}×${height} con texto ${texto.toLowerCase()}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'vertical', 'el tamaño lo pone la prueba');
      await page.setViewportSize({ width, height });
      await page.goto('./');
      await boton(page, 'Ajustes').tap();
      await boton(page, texto).first().tap();
      await empezar(page);
      // Con un regalo y una pelusa, la pausa lleva dos renglones más.
      await page.goto('./');
      await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)!), inventory: ['regalo_rojo', 'pelusa_1'], flags: ['quiere_arreglar', 'quiere_baston', 'siro_se_despierta'] })), SAVE);
      await page.reload();
      await boton(page, 'Continuar').tap();
      await boton(page, 'Pausar').tap();
      await expect(page.getByTestId('pause')).toContainText('Regalos');
      await cabe(page, 'pause');
      await boton(page, 'El caso de los regalos').tap();
      await cabe(page, 'casefile');
      await boton(page, 'Volver').tap();
      await boton(page, 'Reiniciar').tap();
      await cabe(page, 'confirm');
      await page.goto('./');
      await cabe(page, 'menu');
      await boton(page, 'Ajustes').tap();
      await cabe(page, 'settings');
      await boton(page, 'Volver').tap();
      await boton(page, 'Nueva partida').tap();
      await boton(page, 'Sí, partida nueva').tap();
      await cabe(page, 'hero');
      await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)!), inventory: ['regalo_rojo', 'pelusa_1'], taken: ['regalo_rojo'], flags: ['invitado', 'fin'] })), SAVE);
      const [aleix, nora] = await Promise.all(['aleix', 'nora'].map((id) => page.getByTestId(`hero-${id}`).boundingBox()));
      expect(Math.abs(aleix!.width - nora!.width)).toBeLessThan(1);
      expect(aleix!.height).toBe(nora!.height);
      await page.goto('./');
      await boton(page, 'Continuar').tap();
      await expect(page.getByTestId('message')).toBeVisible();
      await cabe(page, 'message');
    });
  }
}
