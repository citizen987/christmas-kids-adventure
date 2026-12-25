import { expect, test as base, type Page } from '@playwright/test';
import type { GameState } from '../../src/logic/state';

interface Debug {
  state(): GameState | null;
  moving(): boolean;
  characters(): { id: string; x: number; y: number }[];
  screenOf(p: { x: number; y: number }): { x: number; y: number } | null;
}
declare global { interface Window { __juego: Debug } }

/** Todos los tests fallan si la consola muestra errores o avisos. */
export const test = base.extend<{ consola: void }>({
  consola: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('console', (m) => {
      // Aviso del propio Chrome sin GPU, ajeno al juego.
      if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall')) problems.push(m.text());
    });
    await use();
    expect(problems, 'consola limpia').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const boton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

export async function empezar(page: Page, hero: 'aleix' | 'nora' = 'nora', name?: string) {
  await page.goto('./?debug');
  await boton(page, 'Nueva partida').tap();
  await page.getByTestId(`hero-${hero}`).tap();
  if (name !== undefined) await page.getByLabel('Tu nombre').fill(name);
  await boton(page, '¡A jugar!').tap();
  await expect(page.getByTestId('room')).toHaveText('Cuarto de los niños');
}

export const estado = async (page: Page) => (await page.evaluate(() => window.__juego.state()))!;
export const quieto = (page: Page) => expect.poll(() => page.evaluate(() => window.__juego.moving()), { timeout: 30_000 }).toBe(false);

/** Toca una casilla con el dedo; si no se ve, camina hacia ella por etapas, como haría una persona. */
export async function tocar(page: Page, target: { x: number; y: number }) {
  for (const step of [...ruta(await estado(page).then((s) => s.pos), target), target]) {
    const at = (await page.evaluate((p) => window.__juego.screenOf(p), step))!;
    // Bajo el dedo tiene que estar el juego: ni fuera de la pantalla ni tapado por un botón.
    const free = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.matches('.escenario canvas') ?? false, at);
    expect(free, `casilla ${step.x},${step.y} a la vista`).toBe(true);
    await page.touchscreen.tap(at.x, at.y);
    await quieto(page);
  }
}

/** Puntos de paso por puertas y escalera, siempre a pocos pasos unos de otros. */
const NUDOS: Record<string, { at: [number, number]; to: string[] }> = {
  ninos: { at: [5, 7], to: ['p1'] },
  padres: { at: [13, 7], to: ['p2'] },
  abuelos: { at: [21, 7], to: ['p3'] },
  bano: { at: [27, 7], to: ['p4'] },
  p1: { at: [5, 11], to: ['ninos', 'p12'] },
  p12: { at: [9, 12], to: ['p1', 'p2'] },
  p2: { at: [14, 12], to: ['p12', 'padres', 'p23', 'e1'] },
  p23: { at: [18, 12], to: ['p2', 'p3'] },
  p3: { at: [22, 12], to: ['p23', 'abuelos', 'p4'] },
  p4: { at: [26, 11], to: ['p3', 'bano'] },
  e1: { at: [14, 15], to: ['p2', 'e2'] },
  e2: { at: [14, 18], to: ['e1', 'e3'] },
  e3: { at: [14, 21], to: ['e2', 'rec'] },
  rec: { at: [14, 24], to: ['e3', 's1', 'c1', 'puerta'] },
  s1: { at: [10, 24], to: ['rec', 's2'] },
  s2: { at: [6, 24], to: ['s1'] },
  c1: { at: [18, 24], to: ['rec', 'c2'] },
  c2: { at: [22, 24], to: ['c1', 'c3'] },
  c3: { at: [24, 27], to: ['c2', 'com'] },
  com: { at: [24, 31], to: ['c3', 'com2'] },
  com2: { at: [20, 32], to: ['com', 'com3'] },
  com3: { at: [20, 35], to: ['com2'] },
  puerta: { at: [14, 27], to: ['rec', 'j1'] },
  j1: { at: [14, 30], to: ['puerta', 'j2'] },
  j2: { at: [14, 33], to: ['j1', 'j3'] },
  j3: { at: [14, 36], to: ['j2', 'j4', 'nieve'] },
  nieve: { at: [10, 38], to: ['j3'] },
  j4: { at: [14, 39], to: ['j3', 'j5'] },
  j5: { at: [14, 42], to: ['j4', 'j6'] },
  j6: { at: [14, 45], to: ['j5', 'hielo', 'j7'] },
  hielo: { at: [10, 45], to: ['j6'] },
  j7: { at: [14, 48], to: ['j6', 'j8'] },
  j8: { at: [15, 51], to: ['j7', 'j9'] },
  j9: { at: [19, 51], to: ['j8', 'cas1'] },
  cas1: { at: [23, 50], to: ['j9', 'cas2'] },
  cas2: { at: [23, 47], to: ['cas1'] },
};

function ruta(from: { x: number; y: number }, to: { x: number; y: number }) {
  const near = (p: { x: number; y: number }) => Object.keys(NUDOS).sort((a, b) =>
    Math.hypot(NUDOS[a].at[0] - p.x, NUDOS[a].at[1] - p.y) - Math.hypot(NUDOS[b].at[0] - p.x, NUDOS[b].at[1] - p.y))[0];
  const start = near(from);
  const end = near(to);
  const queue = [[start]];
  const seen = new Set([start]);
  while (queue.length) {
    const path = queue.shift()!;
    const last = path.at(-1)!;
    if (last === end) return path.map((k) => ({ x: NUDOS[k].at[0], y: NUDOS[k].at[1] }));
    for (const next of NUDOS[last].to) if (!seen.has(next)) { seen.add(next); queue.push([...path, next]); }
  }
  throw new Error(`sin ruta entre ${start} y ${end}`);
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
  await tocar(page, who);
  await leerDialogo(page);
}
