/** Pedir ayuda: pistas por niveles, camino señalado y aviso a quien se atasca. */
import { describe, expect, it } from 'vitest';
import { game } from '../../src/content.ts';
import { newState, type GameState } from '../../src/logic/save/state.ts';
import { Session, type GameEvent } from '../../src/logic/session.ts';
import { PATIENCE, storyProgress } from '../../src/logic/story/patience.ts';
import { go, said } from './ayudas.ts';

const session = (change: Partial<GameState> = {}) => new Session(game, { ...newState(game, 'nora', 'Copo'), talks: { aleix: 1 }, seen: ['saludos.acompanante_saludo', 'pistas.primera_llamada', 'inicio.nota'], ...change });
const hinted = game.content.story.scenes.filter((s) => s.hints);
const text = (key: string) => game.content.texts.es[key];
const ZUCO = hinted.find((s) => s.id === 'pistas.mirar_a_zuco')!;

describe('las pistas', () => {
  it('van de la más vaga a la más clara, y la última se repite', () => {
    const s = session();
    const [first, second] = ZUCO.hints!.map((l) => [text(l.text)]);
    const last = ZUCO.lines.map((l) => text(l.text));
    expect([1, 2, 3, 4].map(() => said(s.call()))).toEqual([first, second, last, last]);
  });

  it('en persona son las mismas y siguen la cuenta', () => {
    const s = session();
    s.call();
    expect(said(go(s, { kind: 'character', id: 'aleix' }))).toEqual([text(ZUCO.hints![1].text)]);
  });

  it('al cambiar de paso se vuelve a empezar', () => {
    const s = session();
    s.call(); s.call();
    s.state.flags.push('quiere_galleta');
    expect(said(s.call())).toEqual([text(hinted.find((h) => h.id === 'pistas.pedir_galleta')!.hints![0].text)]);
  });

  it('todas las del camino hasta el final dicen adónde ir', () => {
    expect(hinted.length).toBeGreaterThan(20);
    expect(hinted.filter((s) => !s.place).map((s) => s.id)).toEqual([]);
  });

  it('la primera llamada se presenta y ayuda a la vez, esté donde esté', () => {
    const s = session({ talks: {}, seen: [], pos: { x: 317, y: 600 } });
    const scenes = s.call().filter((e) => e.type === 'scene');
    expect(scenes.map((e) => said([e])![0])).toEqual([text('guion.pistas.primera_llamada.1'), text('guion.saludos.acompanante_saludo.1')]);
    expect(s.state.talks).toEqual({ aleix: 1 });
  });

  it('con todo hecho, se despide', () => {
    const all = game.content.items;
    const s = session({ inventory: all, taken: all, flags: ['invitado', 'fin', 'pelusin'], finished: true });
    expect([1, 2].map(() => s.call().filter((e) => e.type === 'scene').map((e) => said([e])![0]))).toEqual([1, 2].map(() => [text('guion.pistas.mision_cumplida.1')]));
  });
});

describe('la puerta señalada', () => {
  it('sale con la segunda pista y señala la primera puerta del camino', () => {
    const s = session({ visitedRooms: ['dorm_ninos'] });
    s.call();
    expect(s.beacon).toBeUndefined();
    s.call();
    const door = (type: string) => { const { x, y } = game.content.map.furniture.find((f) => f.type === type)!; return { x, y }; };
    expect(s.beacon).toEqual(door('puerta_ninos'));
    s.state.pos = { x: 300, y: 330 };
    expect(s.beacon).toEqual(door('puerta_cocina'));
    // Ya ha llegado.
    s.state.pos = { x: 376, y: 434 };
    expect(s.beacon).toBeUndefined();
  });

  it('desde cualquier estancia lleva a cualquier otra, puerta a puerta', () => {
    const s = session();
    const rooms = s.world.map.rooms.map((r) => r.id);
    const scene = (s as unknown as { story: { scenes: { id: string; place?: string }[] } }).story.scenes.find((x) => x.id === ZUCO.id)!;
    for (const from of rooms) for (const to of rooms.filter((r) => r !== from)) {
      const [k, a, b, c, d] = s.world.map.rooms.find((r) => r.id === from)!.shapes[0];
      const middle = k === 'rect' ? { x: a + c / 2, y: b + d / 2 } : { x: a, y: b };
      s.state.pos = s.world.isFree(middle) ? middle : s.world.freeNear(middle)!;
      s.state.hint = { id: ZUCO.id, calls: 2 };
      scene.place = to;
      for (let hops = 0; hops < 6 && s.world.roomAt(s.state.pos)?.id !== to; hops++) {
        const at = s.beacon!;
        // Cruzar la puerta señalada: justo al otro lado.
        const side = s.state.pos.y < at.y - 8 ? 14 : -34;
        const beyond = { x: at.x, y: at.y + side };
        s.state.pos = s.world.map.furniture.some((f) => f.type.startsWith('puerta') && f.x === at.x && f.y === at.y) ? (s.world.isFree(beyond) ? beyond : s.world.freeNear(beyond)!) : at;
      }
      expect(`${from} → ${s.world.roomAt(s.state.pos)?.id}`).toBe(`${from} → ${to}`);
    }
  });
});

describe('quien se atasca', () => {
  const wait = (s: Session, seconds: number) => { const out: GameEvent[] = []; for (let i = 0; i < seconds * 10; i++) out.push(...s.update(0.1, 100)); return out.filter((e) => e.type === 'stuck').length; };

  it('recibe un aviso, que se repite si no hace caso y se quita al llamar', () => {
    const s = session();
    expect(wait(s, PATIENCE - 2)).toBe(0);
    expect(s.stuck).toBe(false);
    expect(wait(s, 4)).toBe(1);
    expect(s.stuck).toBe(true);
    expect(wait(s, PATIENCE)).toBe(1);
    s.call();
    expect(s.stuck).toBe(false);
  });

  it('curiosear no es avanzar: ni muebles, ni saludos, ni pelusas', () => {
    const s = session({ visitedRooms: game.content.map.rooms.map((r) => r.id) });
    wait(s, PATIENCE / 2);
    s.state.seen.push('muebles.reloj', 'saludos.roman_saludo');
    s.state.taken.push('pelusa_1');
    expect(wait(s, PATIENCE / 2 + 1)).toBe(1);
  });

  it('avanzar es coger algo de la historia, estrenar estancia o descubrir dónde hay un regalo', () => {
    const count = storyProgress(game.content);
    const { state } = session();
    const before = count(state);
    expect(count({ ...state, taken: ['regalo_rojo'] })).toBe(before + 1);
    expect(count({ ...state, visitedRooms: [...state.visitedRooms, 'cocina'] })).toBe(before + 1);
    expect(count({ ...state, seen: [...state.seen, 'regalo_rojo.zuco_sentado'] })).toBe(before + 1);
  });

  it('no molesta a quien avanza ni a quien ya ha terminado', () => {
    const s = session();
    wait(s, PATIENCE - 5);
    s.state.flags.push('quiere_galleta');
    expect(wait(s, PATIENCE - 5)).toBe(0);
    s.state.finished = true;
    expect(wait(s, PATIENCE * 2)).toBe(0);
  });
});
