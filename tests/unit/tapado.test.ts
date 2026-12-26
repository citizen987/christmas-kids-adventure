import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import type { FurniturePlacement } from '../../src/logic/types.ts';
import { Cover, type Art } from '../../src/logic/world/cover.ts';

const { map: { furniture }, furniture: defs } = game.content;
const TALL = 47;

const arts: Record<string, Art> = {};
const artOf = (f: FurniturePlacement): Art => arts[f.look ?? f.type] ??= (() => {
  const { width: w, height: h, data } = PNG.sync.read(readFileSync(`assets/graficos/mueble/${f.look ?? f.type}.png`));
  return { w, h, painted: (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0 };
})();
const seen = (cover: Cover, x: number, y: number) => [...cover.update({ x, y }, TALL, furniture, defs, artOf)].map((i) => furniture[i].type);

it('detrás de un abeto grande se ve al protagonista, y delante el abeto queda entero', () => {
  expect(seen(new Cover(), 502, 822)).toContain('abeto_grande');
  expect(seen(new Cover(), 462, 860)).toEqual([]);
});

it('dentro de casa también: detrás del perchero', () => {
  expect(seen(new Cover(), 298, 390)).toContain('perchero');
});

it('el portón no se transparenta: ya deja ver', () => {
  for (let x = 236; x <= 304; x += 4) for (let y = 830; y <= 860; y += 5) expect(seen(new Cover(), x, y), `${x},${y}`).not.toContain('porton');
});

it('los marcos de las puertas se ven siempre enteros', () => {
  for (const door of furniture.filter((f) => defs[f.type].flat === 'dintel')) for (let up = 0; up < 50; up += 5) expect(seen(new Cover(), door.x, door.y - up)).not.toContain(door.type);
});

it('no parpadea: entre el umbral de entrar y el de salir, se queda como estaba', () => {
  const wall: FurniturePlacement = { type: 'muro', x: 0, y: 100 };
  const only = { muro: { shape: 'rect', w: 40, h: 2 } };
  const at = (cover: Cover, part: number) => cover.update({ x: 0, y: 50 }, 40, [wall], only, () => ({ w: 40, h: 100, painted: (_x, y) => y >= 50 - 40 * part })).size;
  const cover = new Cover();
  expect([0.4, 0.6, 0.4, 0.2, 0.4].map((part) => at(cover, part))).toEqual([0, 1, 1, 0, 0]);
});
