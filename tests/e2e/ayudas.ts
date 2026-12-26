import { expect, test as base, type Page } from '@playwright/test';
import type { GameState } from '../../src/logic/save/state.ts';

interface Debug {
  state(): GameState | null;
  moving(): boolean;
  characters(): { id: string; x: number; y: number; look?: string }[];
  items(): { id: string; x: number; y: number }[];
  route(p: { x: number; y: number }): { x: number; y: number }[];
  furniture(type: string): { x: number; y: number }[];
  skating(): boolean;
  sounds(): string[];
  vibrations(): string[];
  around(): string[];
  music(): string | null;
  sparks(): number;
  beacon(): { x: number; y: number } | null;
  frame(type: string): number | undefined;
  alphas(type: string): number[];
  changing(): boolean;
  bird(): { x: number; y: number } | null;
  fugitive(): { x: number; y: number } | null;
  facing(id: string): string | undefined;
  mark(): { x: number; y: number } | null;
  lit(): boolean;
  hopping(id: string): boolean;
  heading(): { kind: string; id?: string } | null;
  discovered(p: { x: number; y: number }): boolean;
  screenOf(p: { x: number; y: number }): { x: number; y: number } | null;
}
declare global { interface Window { __juego: Debug } }

/** Todos los tests fallan si la consola muestra errores o avisos. */
export const test = base.extend<{ consola: void }>({
  consola: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('console', (m) => {
      // Avisos del propio Chrome sin GPU y de Playwright, ajenos al juego.
      if (['error', 'warning'].includes(m.type()) && !/GPU stall|Service Worker registration blocked/.test(m.text())) problems.push(m.text());
    });
    await use();
    expect(problems, 'consola limpia').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const boton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Dónde se guardan la partida y los ajustes en el navegador. */
export const SAVE = 'christmas-kids-adventure:partida';
export const SETTINGS = 'christmas-kids-adventure:ajustes';

/** Con `debug=4` se camina cuatro veces más rápido, para que las pruebas no sean eternas. */
export async function empezar(page: Page, hero: 'aleix' | 'nora' = 'nora', name?: string) {
  await page.goto('./?debug=4');
  await boton(page, 'Nueva partida').tap();
  await page.getByTestId(`hero-${hero}`).tap();
  if (name !== undefined) await page.getByLabel('Tu nombre').fill(name);
  await boton(page, '¡A jugar!').tap();
  await expect(page.getByTestId('room')).toHaveText('Cuarto de los niños');
}

/** Continúa una partida preparada, con Nora en ese punto de esa estancia. `speed` es cuántas veces más rápido se camina. */
export async function continuar(page: Page, { at: [x, y], room, flags = [], inventory = [], finished = false, speed = 1 }: { at: Punto; room: string; flags?: string[]; inventory?: string[]; finished?: boolean; speed?: number }) {
  await page.goto(`./?debug=${speed}`);
  await page.evaluate(([key, save]) => localStorage.setItem(key, save), [SAVE, JSON.stringify({
    version: 5, hero: 'nora', heroName: 'Copo', pos: { x, y }, facing: 'down',
    visitedRooms: [room], talks: {}, taken: inventory, inventory, seen: [], flags, finished,
  })] as const);
  await page.reload();
  await page.locator('.boton.principal').tap();
  await expect(page.getByTestId('hud')).toBeVisible();
}

/** La pantalla que se ve cabe entera, sin desplazarla, y sus botones se pueden tocar bien y suenan. */
export async function cabe(page: Page, cual: string) {
  await expect(page.getByTestId(cual)).toBeVisible();
  await expect.poll(() => page.getByTestId(cual).evaluate((s) => ({
    alto: Math.max(0, s.scrollHeight - s.clientHeight),
    ancho: Math.max(0, s.scrollWidth - s.clientWidth),
    pequenos: [...s.querySelectorAll('button')].filter((b) => Math.min(b.offsetWidth, b.offsetHeight) < 44).map((b) => b.textContent),
    // El botón Atrás del móvil pulsa el de volver.
    volver: s.querySelectorAll('[data-back]').length,
    mudos: [...s.querySelectorAll<HTMLElement>('button:not([data-sound])')].map((b) => b.textContent),
  })), cual).toEqual({ alto: 0, ancho: 0, pequenos: [], volver: cual === 'menu' ? 0 : 1, mudos: [] });
}

export const estado = async (page: Page) => (await page.evaluate(() => window.__juego.state()))!;
export const quieto = (page: Page) => expect.poll(() => page.evaluate(() => window.__juego.moving()), { timeout: 30_000 }).toBe(false);

/** Al cerrarse la carta o usar la lupa, la vista va a su sitio: como una persona, se espera a que pare antes de apuntar. */
export const vistaQuieta = (page: Page) => page.evaluate(async () => {
  const at = () => JSON.stringify(window.__juego.screenOf({ x: 0, y: 0 }));
  for (let before = '', still = 0; still < 4;) {
    await new Promise(requestAnimationFrame);
    still = at() === before ? still + 1 : 0;
    before = at();
  }
});

/**
 * Toca un punto del escenario con el dedo. Si no se ve, camina hacia él por etapas,
 * tocando cada vez el tramo más lejano que se vea, como haría una persona.
 */
export async function tocar(page: Page, target: { x: number; y: number }) {
  for (let stage = 0; stage < 40; stage++) {
    await vistaQuieta(page);
    const step = await page.evaluate((target) => {
      const game = window.__juego;
      // Bajo el dedo tiene que estar el juego: ni fuera de la pantalla ni tapado por un botón.
      const visible = (p: { x: number; y: number }) => {
        const at = game.screenOf(p)!;
        return [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].every(([i, j]) =>
          document.elementFromPoint(at.x + i, at.y + j)?.matches('.escenario canvas'));
      };
      const escondido = (p: { x: number; y: number }) => [...game.characters(), ...game.items()]
        .some((c) => Math.abs(c.x - p.x) < 20 && Math.abs(c.y - 10 - p.y) < 20 && !game.discovered(c));
      // En una estancia sin visitar aún no se ve a nadie: el primer toque solo lleva hasta allí.
      if (visible(target)) return { at: game.screenOf(target)!, last: !escondido(target) };
      const alone = (p: { x: number; y: number }) => game.characters().every((c) => Math.abs(c.x - p.x) > 16 || Math.abs(c.y - 14 - p.y) > 28)
        && game.items().every((i) => Math.hypot(i.x - p.x, i.y - 8 - p.y) > 18);
      let from = game.state()!.pos;
      const points = game.route(target).flatMap((to) => {
        const n = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 6);
        const line = Array.from({ length: n }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / n, y: from.y + ((to.y - from.y) * (i + 1)) / n }));
        from = to;
        return line;
      });
      // Parado justo delante, el siguiente toque le daría al propio protagonista, que saluda y no anda.
      const covers = (p: { x: number; y: number }) => Math.abs(target.x - p.x) < 16 && target.y <= p.y + 4 && target.y > p.y - 56;
      const next = points.filter((p) => visible(p) && alone(p) && !covers(p)).at(-1);
      return next ? { at: game.screenOf(next)!, last: false } : null;
    }, target);
    expect(step, `hay por dónde seguir hacia ${target.x},${target.y}`).not.toBeNull();
    await page.touchscreen.tap(step!.at.x, step!.at.y);
    // Al entrar en una estancia puede empezar una conversación a medio camino: se lee y se sigue andando.
    const andando = () => page.evaluate(() => window.__juego.moving());
    while (await andando()) {
      if (await page.getByTestId('dialog').isVisible() && await andando()) await leerDialogo(page);
      else await page.waitForTimeout(50);
    }
    if (step!.last) return;
    // De paso se puede haber tocado un mueble que contesta.
    if (await page.getByTestId('dialog').isVisible()) await leerDialogo(page);
  }
  throw new Error(`no se llega a ${target.x},${target.y}`);
}

type Punto = [x: number, y: number];

/** Mueve uno o dos dedos en línea recta, poco a poco. Cada dedo va de un punto a otro. */
export async function deslizar(page: Page, ...dedos: [desde: Punto, hasta: Punto][]) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', part: number) => cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : dedos.map(([a, b], id) => ({ id, x: a[0] + (b[0] - a[0]) * part, y: a[1] + (b[1] - a[1]) * part })),
  });
  await send('touchStart', 0);
  for (let i = 1; i <= 10; i++) await send('touchMove', i / 10);
  await send('touchEnd', 1);
  await cdp.detach();
}

export async function leerDialogo(page: Page) {
  const dialog = page.getByTestId('dialog');
  await expect(dialog).toBeVisible();
  while (await dialog.isVisible()) {
    await page.waitForTimeout(350);
    await dialog.tap();
  }
}

export async function hablar(page: Page, id: string) {
  const who = (await page.evaluate(() => window.__juego.characters())).find((c) => c.id === id)!;
  await tocar(page, { x: who.x, y: who.y - 10 });
  await leerDialogo(page);
}
