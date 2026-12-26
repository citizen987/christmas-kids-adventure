/**
 * Fotos repetibles: el reloj del juego solo avanza cuando se le dice y el azar es siempre el mismo.
 * Así, dos tandas de la misma versión dan las mismas imágenes y solo se guarda la que ha cambiado de verdad.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import type { Page, Request } from '@playwright/test';
import { PNG } from 'pngjs';

/** Un fotograma del juego, en milisegundos. */
const FRAME = 16;
/** Lo que puede variar un color sin que se note, y cuántos píxeles de cada mil pueden pasarse. */
const COLOR = 24;
const PER_THOUSAND = 0.5;

/** Lo que cada página está cargando, y cuándo cambió por última vez. */
interface Loading { pending: Set<Request>; last: number }
const cargando = new WeakMap<Page, Loading>();
/** Milisegundos de verdad sin nada que cargar para darlo todo por llegado y descifrado. */
const QUIET = 80;

/** Espera, con el reloj del juego parado, a que no quede nada por cargar. */
async function cargado(page: Page): Promise<void> {
  const loading = cargando.get(page)!;
  do await setTimeout(4); while (loading.pending.size > 0 || Date.now() - loading.last < QUIET);
}

/** Para el reloj del juego y fija el azar. Las esperas de `page.waitForTimeout` pasan a ser del reloj parado. */
export async function pararReloj(page: Page): Promise<void> {
  await page.addInitScript(() => {
    let seed = 24;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
  });
  const start = new Date('2026-12-24T20:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  const loading: Loading = { pending: new Set(), last: Date.now() };
  cargando.set(page, loading);
  const done = (r: Request) => { loading.pending.delete(r); loading.last = Date.now(); };
  page.on('request', (r) => { loading.pending.add(r); loading.last = Date.now(); });
  page.on('requestfinished', done);
  page.on('requestfailed', done);
  page.waitForTimeout = (ms) => page.clock.runFor(ms);
}

/** Avanza de fotograma en fotograma hasta que se cumpla. Entre uno y otro se deja llegar lo que se esté cargando. */
export async function hasta(page: Page, ready: () => Promise<boolean>): Promise<void> {
  const limit = Date.now() + 20_000;
  while (!(await ready())) {
    if (Date.now() > limit) throw new Error('no llega lo que se esperaba para la foto');
    await cargado(page);
    await page.clock.runFor(FRAME);
  }
  // Lo último que se ha pedido también tiene que llegar antes de que el reloj siga.
  await cargado(page);
}

/** Si se distinguen a simple vista. */
function distintas(before: Buffer, after: Buffer): boolean {
  const [a, b] = [PNG.sync.read(before), PNG.sync.read(after)];
  if (a.width !== b.width || a.height !== b.height) return true;
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if ([0, 1, 2].some((k) => Math.abs(a.data[i + k] - b.data[i + k]) > COLOR)) changed++;
  }
  return changed > (a.width * a.height * PER_THOUSAND) / 1000;
}

/** Hace la foto y la guarda solo si no es igual que la que había. */
export async function foto(page: Page, name: string): Promise<void> {
  const path = `docs/capturas/${name}.png`;
  const image = await page.screenshot({ animations: 'disabled' });
  if (existsSync(path) && !distintas(readFileSync(path), image)) return;
  writeFileSync(path, image);
  console.log(`cambia ${name}`);
}
