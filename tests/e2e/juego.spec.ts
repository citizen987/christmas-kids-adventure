import type { Page } from '@playwright/test';
import { boton, cabe, empezar, estado, expect, hablar, leerDialogo, quieto, test, tocar } from './ayudas';

const SAVE = 'christmas-kids-adventure:partida';
const SETTINGS = 'christmas-kids-adventure:ajustes';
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
  // Se sigue la estrella y, al llegar, se apaga.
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

/** Cuántos dibujos distintos del fuego se ven en un segundo. */
const llamas = (page: Page) => page.evaluate(async () => {
  const seen = new Set<number | undefined>();
  for (let i = 0; i < 20; i++) { seen.add(window.__juego.frame('chimenea')); await new Promise((r) => setTimeout(r, 50)); }
  return seen.size;
});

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

test('en el jardín, los árboles sueltan su nieve y un pájaro se posa y se va al tocarlo', async ({ page }) => {
  await page.goto('./?debug');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 270, y: 800 }, facing: 'down',
    visitedRooms: ['jardin'], talks: {}, taken: [], inventory: [], seen: [], flags: [], finished: false,
  })), SAVE);
  await page.reload();
  await boton(page, 'Continuar').tap();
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
  await page.goto('./?debug=2');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 310, y: 690 }, facing: 'down',
    visitedRooms: ['jardin'], talks: {}, taken: [], inventory: [], seen: [], flags: [], finished: false,
  })), SAVE);
  await page.reload();
  await boton(page, 'Continuar').tap();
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

for (const [type, room, behind, away] of [['abeto_grande', 'jardin', [502, 822], [440, 850]], ['perchero', 'recibidor', [298, 390], [316, 440]]] as const) {
  test(`detrás de un mueble alto se ve al protagonista: ${type}`, async ({ page }) => {
    await page.goto('./?debug=4');
    await page.evaluate(([k, room, [x, y]]) => localStorage.setItem(k, JSON.stringify({
      version: 5, hero: 'nora', heroName: 'Copo', pos: { x, y }, facing: 'down',
      visitedRooms: [room], talks: {}, taken: [], inventory: [], seen: [], flags: [], finished: false,
    })), [SAVE, room, behind] as const);
    await page.reload();
    await boton(page, 'Continuar').tap();
    const alpha = () => page.evaluate((t) => Math.min(...window.__juego.alphas(t)), type);
    await expect.poll(alpha).toBeCloseTo(0.45);
    await tocar(page, { x: away[0], y: away[1] });
    await expect.poll(alpha).toBe(1);
  });
}

test('con menos movimiento, lo que tapa al protagonista cambia sin fundido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./?debug=4');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 298, y: 390 }, facing: 'down',
    visitedRooms: ['recibidor'], talks: {}, taken: [], inventory: [], seen: [], flags: [], finished: false,
  })), SAVE);
  await page.reload();
  await boton(page, 'Continuar').tap();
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

test('un objeto del suelo se coge aunque el protagonista lo tape', async ({ page }) => {
  await page.goto('./?debug');
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 256, y: 145 }, facing: 'down',
    visitedRooms: ['dorm_padres'], talks: {}, taken: [], inventory: [], seen: [], flags: ['fin'], finished: true,
  })), SAVE);
  await page.reload();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
  const tuft = await page.evaluate(() => window.__juego.screenOf({ x: 256, y: 132 })!);
  await page.touchscreen.tap(tuft.x, tuft.y);
  await expect.poll(async () => (await estado(page)).taken).toContain('pelusa_2');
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

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`lo que se coge llega a su hueco (movimiento: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('./?debug=4');
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({
      version: 5, hero: 'nora', heroName: 'Copo', pos: { x: 316, y: 140 }, facing: 'up',
      visitedRooms: ['dorm_abuelos'], talks: {}, taken: [], inventory: [], seen: [], flags: ['quiere_baston', 'baston_permiso'], finished: false,
    })), SAVE);
    await page.reload();
    await boton(page, 'Continuar').tap();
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
