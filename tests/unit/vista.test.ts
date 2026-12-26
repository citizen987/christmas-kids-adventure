import { describe, expect, test } from 'vitest';
import { game } from '../../src/content.ts';
import { newState } from '../../src/logic/save/state.ts';
import { Session } from '../../src/logic/session.ts';
import { Camera, type Shot } from '../../src/logic/view/camera.ts';
import { Coach } from '../../src/logic/view/coach.ts';
import { framed } from '../../src/logic/view/framing.ts';
import { Gestures } from '../../src/logic/view/gestures.ts';
import { scalesFor, settled } from '../../src/logic/view/scales.ts';

describe('gestos', () => {
  const probar = () => {
    const log: string[] = [];
    const g = new Gestures({
      onTap: (p) => log.push(`toque ${p.x},${p.y}`),
      onHold: (p) => log.push(`quieto ${p.x},${p.y}`),
      onDrag: (p) => log.push(`arrastre ${p.x},${p.y}`),
      onRelease: (v) => log.push(`suelta ${Math.round(v.x)},${Math.round(v.y)}`),
      onPinch: ({ factor, at, by }) => log.push(`pellizco ×${factor} en ${at.x},${at.y} mueve ${by.x},${by.y}`),
      onPinchEnd: () => log.push('fin'),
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

  test('pellizcar no toca ni arrastra, tampoco con el dedo que queda al final', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.down(2, { x: 50, y: 0 }, 5);
    g.move(1, { x: -50, y: 0 }, 10);
    g.up(1, { x: -50, y: 0 }, 20);
    g.move(2, { x: 90, y: 0 }, 25);
    g.up(2, { x: 90, y: 0 }, 30);
    expect(log).toEqual(['pellizco ×2 en 0,0 mueve -25,0', 'fin']);
    log.length = 0;
    g.down(3, { x: 1, y: 1 }, 40);
    g.up(3, { x: 1, y: 1 }, 50);
    expect(log).toEqual(['toque 1,1']);
  });

  test('un dedo quieto avisa una vez y al levantarlo no toca', () => {
    const { g, log } = probar();
    g.down(1, { x: 50, y: 50 }, 0);
    g.wait(300);
    expect(log).toEqual([]);
    g.wait(510);
    g.wait(900);
    g.up(1, { x: 50, y: 50 }, 1000);
    expect(log).toEqual(['quieto 50,50']);
    // El aviso del primer dedo no vale para un toque que ha empezado después.
    g.down(2, { x: 10, y: 10 }, 1100);
    g.wait(1200);
    g.up(2, { x: 10, y: 10 }, 1250);
    expect(log).toEqual(['quieto 50,50', 'toque 10,10']);
  });

  test('tras mantener el dedo se puede arrastrar, y arrastrando no se avisa', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.wait(510);
    g.move(1, { x: 20, y: 0 }, 600);
    g.move(1, { x: 30, y: 0 }, 610);
    g.wait(1200);
    expect(log).toEqual(['quieto 0,0', 'arrastre 10,0']);
  });

  test('se puede volver a pellizcar sin levantar el primer dedo, y la palma no cuenta', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.down(2, { x: 100, y: 0 }, 5);
    g.down(3, { x: 300, y: 300 }, 6);
    g.move(3, { x: 200, y: 300 }, 7);
    g.move(2, { x: 50, y: 0 }, 10);
    g.up(3, { x: 200, y: 300 }, 12);
    g.up(2, { x: 50, y: 0 }, 15);
    g.down(4, { x: 100, y: 0 }, 20);
    g.move(4, { x: 200, y: 0 }, 25);
    expect(log).toEqual(['pellizco ×1 en 50,0 mueve 0,0', 'pellizco ×0.5 en 25,0 mueve -25,0', 'fin', 'pellizco ×2 en 100,0 mueve 50,0']);
  });

  test('pasar de arrastrar a pellizcar frena la vista', () => {
    const { g, log } = probar();
    g.down(1, { x: 0, y: 0 }, 0);
    g.move(1, { x: 20, y: 0 }, 10);
    g.move(1, { x: 40, y: 0 }, 20);
    g.down(2, { x: 140, y: 0 }, 25);
    expect(log).toEqual(['arrastre 20,0', 'suelta 0,0']);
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
  const nueva = (calm = false) => new Camera(world, 200, { w: 800, h: 1600 }, 4, () => calm);
  const punto = (x: number, y: number, covered = 0): Shot => ({ main: { x, y, w: 0, h: 0 }, covered });
  const pasar = (c: Camera, focus: Shot, seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) c.update(1 / 60, focus);
  };

  test('sigue a quien toca sin enseñar más allá del borde', () => {
    const c = nueva();
    c.update(0, punto(250, 450));
    expect(c.corner).toEqual({ x: 150, y: 250 });
    c.update(0, punto(5, 895));
    expect(c.corner).toEqual({ x: 0, y: 500 });
  });

  test('arrastrada, se queda donde se deja, y vuelve al seguir', () => {
    const c = nueva();
    const focus = punto(250, 450);
    c.update(0, focus);
    c.drag({ x: -200, y: 400 });
    expect(c.corner).toEqual({ x: 200, y: 150 });
    pasar(c, focus, 1);
    expect(c.corner).toEqual({ x: 200, y: 150 });
    c.follow();
    c.update(1 / 60, focus);
    expect(c.corner.x).toBeGreaterThan(150);
    pasar(c, focus, 1.5);
    expect(c.corner).toEqual({ x: 150, y: 250 });
  });

  test('la inercia se frena y no se sale', () => {
    const c = nueva();
    const focus = punto(250, 450);
    c.update(0, focus);
    c.drag({ x: 0, y: -4 });
    c.fling({ x: 0, y: -100_000 });
    pasar(c, focus, 3);
    expect(c.corner).toEqual({ x: 150, y: 500 });
  });

  test('se aleja poco a poco y acaba en la distancia exacta', () => {
    const c = nueva();
    const focus = punto(250, 450);
    c.update(0, focus);
    c.zoomTo(2);
    c.update(1 / 60, focus);
    expect(c.scale).toBeGreaterThan(2);
    expect(c.scale).toBeLessThan(4);
    pasar(c, focus, 1);
    expect(c.scale).toBe(2);
    expect(c.view).toEqual({ w: 400, h: 800 });
  });

  test('al pellizcar, lo que hay entre los dedos se queda donde está, también al ajustarse', () => {
    const c = nueva();
    const focus = punto(250, 450);
    c.update(0, focus);
    const at = { x: 600, y: 400 };
    const bajo = () => ({ x: c.corner.x + at.x / c.scale, y: c.corner.y + at.y / c.scale });
    const antes = bajo();
    c.zoomAround(5.4, at);
    expect(Math.hypot(bajo().x - antes.x, bajo().y - antes.y)).toBeLessThan(1.5);
    c.zoomTo(5);
    pasar(c, focus, 1);
    expect(c.scale).toBe(5);
    expect(Math.hypot(bajo().x - antes.x, bajo().y - antes.y)).toBeLessThan(1.5);
  });

  test('al soltar se queda en una distancia nítida y dentro de los límites', () => {
    const scales = { far: 2, near: 4, closest: 6 };
    expect([1, 2.4, 3.3, 4.6, 9].map((s) => settled(s, scales))).toEqual([2, 2, 3, 5, 6]);
  });

  test('si el móvil pide menos movimiento, todo va de golpe', () => {
    const c = nueva(true);
    const focus = punto(250, 450);
    c.drag({ x: -200, y: 0 });
    c.fling({ x: 5000, y: 0 });
    c.update(1 / 60, focus);
    expect(c.corner.x).toBe(200);
    c.follow();
    c.zoomTo(2);
    c.update(1 / 60, focus);
    expect(c.scale).toBe(2);
    expect(c.corner).toEqual({ x: 50, y: 50 });
  });

  // Pantalla de 200 × 400 píxeles del escenario.
  test('lo que tapa la interfaz no cuenta: el hueco libre llega justo al borde', () => {
    const c = nueva();
    c.update(0, punto(250, 450, 400));
    expect(c.corner.y).toBe(300);
    c.update(0, punto(250, 895, 400));
    expect(c.corner.y).toBe(600);
  });

  test('al abrirse y cerrarse la carta la vista va poco a poco, y sin tocar nada no se mueve', () => {
    const c = nueva();
    c.update(0, punto(250, 846));
    const other = { x: 300, y: 800, w: 20, h: 40 };
    const talking = { ...punto(250, 846, 800), other };
    const ys = [c.corner.y];
    for (let i = 0; i < 90; i++) { c.update(1 / 60, talking); ys.push(c.corner.y); }
    const steps = ys.slice(1).map((y, i) => y - ys[i]);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...steps)).toBeLessThan(30);
    expect(steps.slice(-20)).toEqual(Array(20).fill(0));
    expect(c.corner.y).toBe(700);
    c.update(1 / 60, punto(250, 846));
    expect(ys.at(-1)! - c.corner.y).toBeLessThan(30);
    pasar(c, punto(250, 846), 1.5);
    expect(c.corner.y).toBe(500);
  });

  test('con menos movimiento, la carta mueve la vista de golpe', () => {
    const c = nueva(true);
    c.update(0, punto(250, 846));
    c.update(1 / 60, punto(250, 846, 800));
    expect(c.corner.y).toBe(700);
  });

  test('si alguien arrastra la vista, que aparezca un objeto no la mueve', () => {
    const c = nueva();
    c.update(0, punto(250, 450));
    c.drag({ x: 0, y: 200 });
    const { corner } = c;
    pasar(c, punto(250, 450, 280), 1);
    expect(c.corner).toEqual(corner);
  });

  test('nunca enseña más nieve de la que hay dibujada debajo', () => {
    for (const scale of [1, 1.5, 2, 3, 4, 6]) for (const covered of [0, 280, 900, 1300]) {
      const c = new Camera(world, 200, { w: 800, h: 1200 }, scale, () => false);
      c.update(0, punto(250, 895, covered));
      expect(c.corner.y + c.view.h, `×${scale}, ${covered} tapados`).toBeLessThanOrEqual(1100 + 1);
    }
  });

  test('de lejos siempre se ve más que de cerca, en cualquier móvil', () => {
    for (const [w, h, dpr] of [[360, 603, 3], [412, 839, 2.625], [390, 664, 3], [839, 412, 2.625], [320, 480, 2], [360, 603, 1]]) {
      const { near, far } = scalesFor({ w: w * dpr, h: h * dpr }, { w: 542, h: 918 });
      expect(far, `${w}×${h}`).toBeLessThan(near);
      expect(far).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('encuadre', () => {
  const nora = { x: 100, y: 100, w: 20, h: 40 };

  test('los dos en el centro si caben', () => {
    expect(framed(nora, { w: 200, h: 100 })).toEqual({ x: 110, y: 120 });
    expect(framed(nora, { w: 200, h: 100 }, { x: 130, y: 60, w: 20, h: 40 })).toEqual({ x: 125, y: 100 });
  });

  test('si no caben, el protagonista entero y del otro lo que se pueda', () => {
    expect(framed(nora, { w: 200, h: 60 }, { x: 100, y: 40, w: 20, h: 40 }).y).toBe(110);
    expect(framed(nora, { w: 200, h: 60 }, { x: 100, y: 160, w: 20, h: 40 }).y).toBe(130);
  });

  test('si ni él cabe, se le ve la cara', () => {
    expect(framed(nora, { w: 200, h: 20 }).y).toBe(110);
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

describe('pistas de los gestos', () => {
  const nuevo = (known: ('a' | 'b')[] = []) => {
    const learned: string[][] = [];
    const coach = new Coach<'a' | 'b'>(['a', 'b'], known, (k) => learned.push(k));
    /** Pasa el tiempo y devuelve la pista que queda. */
    const pasa = (seconds: number, free = true) => { let hint = null; for (let t = 0; t < seconds; t++) hint = coach.update(1, free); return hint; };
    return { coach, learned, pasa };
  };

  test('salen de una en una, con descanso, y al hacer el gesto se van', () => {
    const { coach, learned, pasa } = nuevo();
    expect(pasa(3)).toBeNull();
    expect(pasa(1)).toBe('a');
    coach.learn('a');
    expect(pasa(11)).toBeNull();
    expect(pasa(1)).toBe('b');
    // Si no se hace, se va sola y no insiste.
    expect(pasa(9)).toBeNull();
    expect(pasa(60)).toBeNull();
    expect(learned).toEqual([['a'], ['a', 'b']]);
  });

  test('lo ya descubierto no se enseña', () => {
    const { coach, pasa } = nuevo(['a']);
    coach.learn('b');
    expect(pasa(60)).toBeNull();
  });

  test('mientras hay algo que leer, se esconden y el tiempo no cuenta', () => {
    const { pasa } = nuevo();
    expect(pasa(60, false)).toBeNull();
    expect(pasa(4)).toBe('a');
    expect(pasa(60, false)).toBeNull();
    expect(pasa(5)).toBe('a');
  });
});
