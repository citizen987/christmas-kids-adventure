import { expect, it } from 'vitest';
import { compile } from '../../tools/content/compile.ts';

it('todos los textos usan signos que tiene la letra del juego (alfabeto latino occidental)', () => {
  const usados = new Set(Object.values(compile().texts).flatMap((idioma) => Object.values(idioma)).join(''));
  expect([...usados].filter((c) => !/[\s!-~¡-ÿ‘’“”–—…]/.test(c))).toEqual([]);
});
