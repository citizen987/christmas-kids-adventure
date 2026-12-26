import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { duration, soften } from '../../src/logic/haptics/pattern.ts';
import { Turn } from '../../src/logic/haptics/turn.ts';
import { Node } from '../../tools/content/check.ts';
import { compileHaptics } from '../../tools/content/haptics.ts';

const { patterns, moments } = game.content.haptics;
/** Lo que vibra de verdad, sin los silencios. */
const felt = (pulses: number[]) => pulses.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);

describe('las vibraciones del juego', () => {
  it('se notan más cuanto más importan', () => {
    const of = (importance: number) => Object.values(patterns).filter((p) => p.importance === importance).map((p) => felt(p.pulses));
    expect(Math.max(...of(1))).toBeLessThan(Math.min(...of(2)));
    expect(Math.max(...of(2))).toBeLessThan(Math.min(...of(3)));
  });

  it('lo que se repite sin parar no vibra', () => {
    for (const often of ['pasar', 'carta', 'toque']) expect(moments).not.toHaveProperty(often);
  });

  it('solo los premios se hacen notar', () => {
    const rewards = Object.entries(moments).filter(([, id]) => patterns[id].importance === 3).map(([moment]) => moment);
    expect(rewards.sort()).toEqual(['final', 'objeto', 'tesoro']);
  });
});

it('suave acorta los pulsos y conserva el ritmo; en «no», nada', () => {
  expect(soften([20, 80, 40], 'normal')).toEqual([20, 80, 40]);
  expect(soften([30, 80, 40], 'suave')).toEqual([18, 80, 24]);
  expect(soften([20], 'suave')).toEqual([15]);
  expect(soften([20, 80, 40], 'no')).toEqual([]);
  expect(duration([20, 80, 40])).toBe(140);
});

describe('una sola vibración a la vez', () => {
  const touch = { importance: 1, pulses: [20] };
  const reward = { importance: 3, pulses: [20, 60, 40] };

  it('un toque no corta un premio, pero un premio sí corta un toque', () => {
    const turn = new Turn();
    expect(turn.take(touch, 0)).toBe(true);
    expect(turn.take(reward, 10)).toBe(true);
    expect(turn.take(touch, 100)).toBe(false);
    expect(turn.take(touch, 300)).toBe(true);
  });

  it('los toques muy seguidos no se hacen zumbido', () => {
    const turn = new Turn();
    expect([0, 30, 60, 90, 120].map((now) => turn.take(touch, now))).toEqual([true, false, false, true, false]);
  });
});

it('los fallos de los datos dicen dónde están', () => {
  const problems: string[] = [];
  compileHaptics(new Node({
    patrones: { largo: { importancia: 4, pulsos: [500] }, cojo: { importancia: 1, pulsos: [10, 50] }, pegado: { importancia: 1, pulsos: [10, 5, 10] } },
    momentos: { boton: 'largo', contesta: 'terremoto', bocina: 'cojo' },
  }, 'vibraciones.yaml', problems));
  const said = problems.join('\n');
  expect(said).toContain('vibraciones.yaml › patrones › largo › importancia: tiene que ser 1, 2 o 3');
  expect(said).toContain('vibraciones.yaml › patrones › largo › pulsos › 1: un pulso dura entre 20 y 100');
  expect(said).toContain('patrones › cojo › pulsos: hace falta un número impar');
  expect(said).toContain('patrones › pegado › pulsos › 2: un silencio dura entre 40 y 200');
  expect(said).toContain('no existe el patrón «terremoto»');
  expect(said).toContain('«bocina» no se reconoce');
  expect(said).toContain('falta «encaja»');
  expect(said).toContain('«pegado» no se usa en ningún momento');
});
