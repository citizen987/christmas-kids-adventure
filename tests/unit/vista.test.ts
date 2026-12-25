import { describe, expect, test } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session } from '../../src/logic/session.ts';
import { Camera } from '../../src/logic/view/camera.ts';
import { Gestures } from '../../src/logic/view/gestures.ts';
import { scalesFor } from '../../src/logic/view/scales.ts';

describe('gestos', () => {
  const probar = () => {
    const log: string[] = [];
    const g = new Gestures({
      onTap: (p) => log.push(`toque ${p.x},${p.y}`),
      onDrag: (p) => log.push(`arrastre ${p.x},${p.y}`),
      onRelease: (v) => log.push(`suelta ${Math.round(v.x)},${Math.round(v.y)}`),
    });
    return { g, log };
  };

  test('tocar cuenta al levantar el dedo, aunque tiemble', () => {
    const { g, log } = probar();
    g.down(1, { x: 50, y: 50 }, 0);
    g.move(1, { x: 57, y: 54 }, 20);
    expect(log).toEqual([]);
    g.up(1, { x: 57, y: 54 }, 40);
    expect(log).toEqual(['toque 57,54']);
  });

  test('arrastrar no es tocar, ni aunque se vuelva al principio', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.move(1, { x: 20, y: 0 }, 10);
    g.move(1, { x: 30, y: 5 }, 20);
    g.move(1, { x: 0, y: 0 }, 30);
    g.up(1, { x: 0, y: 0 }, 500);
    expect(log).toEqual(['arrastre 10,5', 'arrastre -30,-5', 'suelta 0,0']);
  });

  test('al soltar en marcha se sabe a qué velocidad iba', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    for (let i = 1; i <= 5; i++) g.move(1, { x: i * 20, y: 0 }, i * 10);
    g.up(1, { x: 100, y: 0 }, 50);
    expect(log.at(-1)).toBe('suelta 2000,0');
  });

  test('con dos dedos no pasa nada hasta levantar los dos', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.down(2, { x: 50, y: 0 }, 5);
    g.move(1, { x: -40, y: 0 }, 10);
    g.up(1, { x: -40, y: 0 }, 20);
    g.move(2, { x: 90, y: 0 }, 25);
    g.up(2, { x: 90, y: 0 }, 30);
    expect(log).toEqual([]);
    g.down(3, { x: 1, y: 1 }, 40);
    g.up(3, { x: 1, y: 1 }, 50);
    expect(log).toEqual(['toque 1,1']);
  });

  test('si el navegador se queda con el dedo, no se toca nada', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.cancel(1);
    g.up(1, { x: 0, y: 0 }, 10);
    expect(log).toEqual([]);
  });
});

describe('cámara', () => {
  const world = { w: 500, h: 900 };
  const nueva = (calm = false) => new Camera(world, { w: 800, h: 1600 }, 4, () => calm);
  const pasar = (c: Camera, focus: { x: number; y: number }, seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) c.update(1 / 60, focus);
  };

  test('sigue a quien toca sin enseñar más allá del borde', () => {
    const c = nueva();
    c.update(0, { x: 250, y: 450 });
    expect(c.corner).toEqual({ x: 150, y: 250 });
    c.update(0, { x: 5, y: 895 });
    expect(c.corner).toEqual({ x: 0, y: 500 });
  });

  test('arrastrada, se queda donde se deja, y vuelve al seguir', () => {
    const c = nueva();
    const focus = { x: 250, y: 450 };
    c.update(0, focus);
    c.drag({ x: -200, y: 400 });
    expect(c.corner).toEqual({ x: 200, y: 150 });
    pasar(c, focus, 1);
    expect(c.corner).toEqual({ x: 200, y: 150 });
    c.follow(focus);
    c.update(1 / 60, focus);
    expect(c.corner.x).toBeGreaterThan(150);
    pasar(c, focus, 1.5);
    expect(c.corner).toEqual({ x: 150, y: 250 });
  });

  test('la inercia se frena y no se sale', () => {
    const c = nueva();
    const focus = { x: 250, y: 450 };
    c.update(0, focus);
    c.drag({ x: 0, y: -4 });
    c.fling({ x: 0, y: -100_000 });
    pasar(c, focus, 3);
    expect(c.corner).toEqual({ x: 150, y: 500 });
  });

  test('se aleja poco a poco y acaba en la distancia exacta', () => {
    const c = nueva();
    const focus = { x: 250, y: 450 };
    c.update(0, focus);
    c.zoomTo(2);
    c.update(1 / 60, focus);
    expect(c.scale).toBeGreaterThan(2);
    expect(c.scale).toBeLessThan(4);
    pasar(c, focus, 1);
    expect(c.scale).toBe(2);
    expect(c.view).toEqual({ w: 400, h: 800 });
  });

  test('si el móvil pide menos movimiento, todo va de golpe', () => {
    const c = nueva(true);
    const focus = { x: 250, y: 450 };
    c.drag({ x: -200, y: 0 });
    c.fling({ x: 5000, y: 0 });
    c.update(1 / 60, focus);
    expect(c.corner.x).toBe(200);
    c.follow(focus);
    c.zoomTo(2);
    c.update(1 / 60, focus);
    expect(c.scale).toBe(2);
    expect(c.corner).toEqual({ x: 50, y: 50 });
  });

  test('de lejos siempre se ve más que de cerca, en cualquier móvil', () => {
    for (const [w, h, dpr] of [[360, 603, 3], [412, 839, 2.625], [390, 664, 3], [839, 412, 2.625], [320, 480, 2], [360, 603, 1]]) {
      const { near, far } = scalesFor({ w: w * dpr, h: h * dpr }, { w: 542, h: 918 });
      expect(far, `${w}×${h}`).toBeLessThan(near);
      expect(far).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('estancias sin visitar', () => {
  test('todo personaje y objeto está en alguna, para poder esconderlo', () => {
    const { world, itemsInWorld } = new Session(game, newState(game, 'nora', ''));
    for (const thing of [...world.characters, ...itemsInWorld]) expect(world.roomAt(thing), thing.id).toBeDefined();
  });

  test('se descubre a la vez lo que se ilumina a la vez', () => {
    const session = new Session(game, newState(game, 'nora', ''));
    const place = (id: string) => session.world.characters.find((c) => c.id === id)!;
    expect(session.discovered(place('aleix'))).toBe(false);
    session.update(0, 0);
    expect(session.discovered(place('aleix'))).toBe(true);
    expect(session.discovered(place('damian'))).toBe(false);
    session.state.visitedRooms.push('salon');
    expect(session.discovered(place('damian'))).toBe(true);
    expect(session.discovered(place('peluson'))).toBe(false);
  });
});
