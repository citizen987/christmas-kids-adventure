/** Genera las capturas de `docs/capturas/`. Solo se ejecuta con `npm run capturas`. */
import type { Page } from '@playwright/test';
import { boton, empezar, expect, leerDialogo, test } from './ayudas';

test.skip(!process.env.CAPTURAS, 'solo bajo petición');

const foto = (page: Page, name: string) => page.screenshot({ path: `docs/capturas/${name}.png` });

/** Coloca la partida guardada en un punto del mapa para retratarlo. */
async function en(page: Page, x: number, y: number, facing = 'down', inventory = ['galleta'], more: object = {}) {
  await page.goto('./?debug');
  await page.evaluate(([x, y, facing, inventory, more]) => {
    const key = 'christmas-kids-adventure:partida';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), pos: { x, y }, facing, version: 4, inventory, ...more }));
  }, [x, y, facing, inventory, more] as const);
  await page.reload();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  await expect(page.getByTestId('room')).not.toBeEmpty();
  await page.waitForTimeout(400);
}

test('capturas', async ({ page }) => {
  // Lo que queda libre en un móvil corriente con las barras del navegador.
  await page.setViewportSize({ width: 360, height: 603 });
  await page.goto('./');
  // Sin pistas de gestos por medio.
  await page.evaluate(() => localStorage.setItem('christmas-kids-adventure:ajustes', JSON.stringify({ gestures: ['drag', 'pinch', 'hold'] })));
  await page.reload();
  await page.waitForTimeout(300);
  await foto(page, '01-menu');
  await boton(page, 'Nueva partida').tap();
  await foto(page, '02-protagonista');
  await empezar(page);
  await page.waitForTimeout(400);
  await foto(page, '03-cuarto-ninos');
  await page.getByTestId('magnifier').tap();
  await page.waitForTimeout(1000);
  await foto(page, '34-de-lejos');
  await en(page, 180, 300);
  await foto(page, '04-salon');
  const nota = await page.evaluate(() => window.__juego.screenOf(window.__juego.furniture('nota')[0])!);
  await page.touchscreen.tap(nota.x, nota.y);
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.locator('.escribiendo')).toHaveCount(0);
  await page.waitForTimeout(400);
  await page.getByTestId('dialog').tap();
  await expect(page.getByTestId('dialog')).toContainText('Guay');
  await expect(page.locator('.escribiendo')).toHaveCount(0);
  await foto(page, '20-nota');
  await en(page, 376, 434, 'right');
  const elisa = await page.evaluate(() => window.__juego.screenOf({ x: 394, y: 416 })!);
  await page.touchscreen.tap(elisa.x, elisa.y);
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.locator('.escribiendo')).toHaveCount(0);
  await foto(page, '05-dialogo');
  await en(page, 292, 640);
  await foto(page, '06-jardin');
  await en(page, 94, 652, 'right');
  await foto(page, '07-cabana');
  await boton(page, 'Pausar').tap();
  await foto(page, '08-pausa');
  await en(page, 94, 652, 'right', ['regalo_rojo'], { flags: ['quiere_arreglar'], seen: ['inicio.nota', 'regalo_azul.siro_dormido'] });
  await page.getByTestId('collections').getByRole('button').tap();
  await foto(page, '17-el-caso');
  // Como antes de la foto: el regalo rojo, otra vez sin encontrar.
  await en(page, 256, 450, 'down', ['galleta'], { flags: [], seen: ['inicio.nota'], taken: ['galleta'] });
  await foto(page, '11-sala-juegos');
  await en(page, 336, 300, 'right');
  await foto(page, '12-comedor');
  await en(page, 254, 384, 'up');
  await foto(page, '13-puerta');
  await en(page, 376, 434, 'right');
  await page.getByTestId('inventory').getByRole('button').tap();
  await page.waitForTimeout(400);
  await foto(page, '14-usar-objeto');
  const zuco = await page.evaluate(() => window.__juego.screenOf(window.__juego.characters().find((c) => c.id === 'zuco')!)!);
  await page.touchscreen.tap(zuco.x, zuco.y - 16);
  await leerDialogo(page);
  await page.waitForTimeout(1500);
  await foto(page, '18-zuco-se-aparta');
  const gift = await page.evaluate(() => window.__juego.screenOf(window.__juego.items().find((i) => i.id === 'regalo_rojo')!)!);
  await page.touchscreen.tap(gift.x, gift.y - 12);
  await leerDialogo(page);
  await expect(page.getByTestId('collections')).toContainText('1/4');
  await page.waitForTimeout(400);
  await foto(page, '19-regalos');
  await en(page, 392, 690, 'right', ['pelota']);
  await foto(page, '21-siro-dormido');
  await page.getByTestId('inventory').getByRole('button').tap();
  const siro = await page.evaluate(() => window.__juego.screenOf(window.__juego.characters().find((c) => c.id === 'siro')!)!);
  await page.touchscreen.tap(siro.x, siro.y - 12);
  await leerDialogo(page);
  await page.waitForTimeout(1500);
  await foto(page, '22-siro-patina');
  await en(page, 408, 856, 'up', ['zanahoria', 'bufanda', 'pelota', 'galleta']);
  await foto(page, '23-muneco-sin-nariz');
  for (let i = 0; i < 2; i++) {
    await page.getByTestId('inventory').getByRole('button').first().tap();
    const muneco = await page.evaluate(() => window.__juego.screenOf(window.__juego.furniture('muneco_nieve')[0])!);
    await page.touchscreen.tap(muneco.x, muneco.y);
    await leerDialogo(page);
  }
  await page.waitForTimeout(600);
  await foto(page, '24-muneco-elegante');
  await en(page, 106, 452, 'left', ['baston']);
  await foto(page, '25-banera');
  await page.getByTestId('inventory').getByRole('button').tap();
  const banera = await page.evaluate(() => window.__juego.screenOf(window.__juego.furniture('banera')[0])!);
  await page.touchscreen.tap(banera.x, banera.y);
  await leerDialogo(page);
  await page.waitForTimeout(600);
  await foto(page, '26-banera-vacia');
  await page.goto('./');
  await boton(page, 'Ajustes').tap();
  await foto(page, '15-ajustes');
  await boton(page, 'Català').tap();
  await en(page, 180, 300);
  await foto(page, '16-catalan');
  await page.goto('./');
  await boton(page, 'Configuració').tap();
  await boton(page, 'Castellano').tap();
  const vertical = page.viewportSize()!;
  await page.setViewportSize({ width: 740, height: 300 });
  await en(page, 200, 800, 'left');
  await foto(page, '09-horizontal');
  await en(page, 270, 290);
  await foto(page, '10-salon-horizontal');
  // Al final: la partida queda terminada.
  await page.setViewportSize(vertical);
  const gifts = ['regalo_rojo', 'regalo_azul', 'regalo_dorado', 'regalo_morado'];
  const guest = { version: 5, taken: gifts, flags: ['invitado'], seen: ['final.a_comer'] };
  await en(page, 186, 746, 'left', gifts, { taken: gifts });
  await foto(page, '27-huellas');
  await en(page, 406, 346, 'up', gifts, guest);
  await foto(page, '28-todos-a-la-mesa');
  await en(page, 258, 300, 'up', gifts, guest);
  await foto(page, '29-regalos-en-su-sitio');
  await en(page, 440, 346, 'up', [...gifts, 'paquete'], { ...guest, taken: [...gifts, 'paquete'] });
  await page.getByTestId('inventory').getByRole('button').tap();
  const invitado = await page.evaluate(() => window.__juego.screenOf(window.__juego.characters().find((c) => c.id === 'peluson')!)!);
  await page.touchscreen.tap(invitado.x, invitado.y - 12);
  await leerDialogo(page);
  await expect(page.getByTestId('message')).toBeVisible();
  await page.waitForTimeout(400);
  await foto(page, '30-final');
  await page.getByTestId('message').getByRole('button').tap();
  await page.waitForTimeout(1000);
  await foto(page, '31-peluson-peinado');
  const tufts = Array.from({ length: 10 }, (_, i) => `pelusa_${i + 1}`);
  await en(page, 246, 164, 'right', gifts, { taken: gifts, flags: ['invitado', 'fin'], finished: true });
  await foto(page, '32-pelusas');
  await en(page, 440, 346, 'up', [...gifts, ...tufts], { taken: [...gifts, ...tufts], flags: ['invitado', 'fin', 'pelusin'], finished: true });
  await foto(page, '33-pelusin');
  await en(page, 445, 420, 'up', []);
  const horno = await page.evaluate(() => window.__juego.screenOf(window.__juego.furniture('horno')[0])!);
  await page.touchscreen.tap(horno.x, horno.y);
  await expect(page.getByTestId('dialog')).toBeVisible();
  await page.waitForTimeout(2500);
  await foto(page, '35-horno');
  await en(page, 100, 166, 'down', [], { flags: [], taken: [], seen: ['saludos.acompanante_saludo', 'pistas.primera_llamada', 'inicio.nota'], talks: { aleix: 1 }, hint: { id: 'pistas.mirar_a_zuco', calls: 1 }, finished: false });
  await page.getByTestId('walkie').tap();
  await expect(page.getByTestId('dialog')).toBeVisible();
  await page.waitForTimeout(2500);
  await foto(page, '36-walkie');
});
