import { expect, it } from 'vitest';
// @ts-expect-error: los scripts de dibujo son JavaScript sin tipos.
import { GLIFOS, negrita } from '../../assets/scripts/letra/glifos.mjs';
import { compile } from '../../tools/content/compile.ts';

const letras = GLIFOS as Record<string, { filas: string[]; baja: number }>;

it('la letra del juego tiene todos los signos de los textos, en todos los idiomas (si falla: dibújalo en letra/glifos.mjs)', () => {
  const usados = new Set(Object.values(compile().texts).flatMap((idioma) => Object.values(idioma)).join('').replace(/\{\w+\}/g, ''));
  expect([...usados].filter((c) => c.trim() && !(c in letras))).toEqual([]);
});

it('las filas de cada signo miden lo mismo, también en negrita', () => {
  const torcidos = Object.entries(letras).filter(([letra, glifo]) =>
    [glifo, negrita(letra, glifo)].some((g) => new Set(g.filas.map((f: string) => f.length)).size !== 1));
  expect(torcidos).toEqual([]);
});
