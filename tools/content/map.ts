/** Escenario: `escenario.yaml`, `mobiliario.yaml` y un archivo por estancia. */
import type { FurnitureDef, FurniturePlacement, MapData, RoomDef, Shape, ZoneDef } from '../../src/logic/types.ts';
import type { Node } from './check.ts';
import type { SoundReader } from './sounds.ts';
import type { ThingReader } from './things.ts';

const SHAPES = ['rect', 'ellipse'];

function shape(node: Node): Shape {
  const [kind, ...size] = Array.isArray(node.value) ? node.value : [];
  if (SHAPES.includes(kind) && size.length === 4 && size.every((n) => Number.isFinite(n))) return [kind, ...size] as Shape;
  node.fail('se esperaba [rect, x, y, ancho, alto] o [ellipse, centro x, centro y, radio x, radio y]');
  return ['rect', 0, 0, 1, 1];
}
const area = ({ shapes }: RoomDef) => shapes.reduce((sum, [kind, , , c, d]) => sum + c * d * (kind === 'rect' ? 1 : Math.PI), 0);

/** Más rápido cansaría la vista y gastaría batería. */
const MAX_FPS = 12;

export function compileFurniture(node: Node, sounds: SoundReader): Record<string, FurnitureDef> {
  return Object.fromEntries(Object.entries(node.fields()).map(([id, def]) => {
    const { base, plano, ritmo, resplandor, ambiente, al_pasar, alfombra, suelta_nieve, posadero, de_frente, destaca, aire, al_cambiar } = def.fields(['base', 'plano', 'ritmo', 'resplandor', 'ambiente', 'al_pasar', 'alfombra', 'suelta_nieve', 'posadero', 'de_frente', 'destaca', 'aire', 'al_cambiar']);
    if (!al_pasar.missing && plano.value !== 'dintel') al_pasar.fail('solo puede llevarlo una puerta (plano: dintel)');
    if (!alfombra.missing && plano.value !== 'suelo') alfombra.fail('solo puede llevarlo algo que esté en el suelo (plano: suelo)');
    const change = al_cambiar.missing ? undefined : al_cambiar.fields(['ritmo', 'suena']);
    for (const n of [ritmo, change?.ritmo]) if (n && !(n === ritmo && n.missing) && !(Number(n.value) > 0 && Number(n.value) <= MAX_FPS)) n.fail(`se esperaba un número de dibujos por segundo, hasta ${MAX_FPS}`);
    if (!plano.missing) for (const n of [suelta_nieve, posadero, al_cambiar]) if (!n.missing) n.fail('no puede llevarlo algo plano');
    const alive = { ...(!ritmo.missing && { fps: Number(ritmo.value) }), ...(!resplandor.missing && resplandor.flag() && { glow: true }),
      ...(!ambiente.missing && { ambience: sounds.one(ambiente, true) }), ...(!al_pasar.missing && { passing: sounds.one(al_pasar) }), ...(!alfombra.missing && alfombra.flag() && { rug: true }),
      ...(!suelta_nieve.missing && { sheds: sounds.one(suelta_nieve) }), ...(!posadero.missing && { perch: posadero.number() }), ...(!de_frente.missing && de_frente.flag() && { frontal: true }), ...(!destaca.missing && destaca.flag() && { key: true }), ...(!aire.missing && { air: aire.number() }),
      ...(change && { arrives: { fps: Number(change.ritmo.value), ...(!change.suena.missing && { sound: sounds.one(change.suena) }) } }),
    };
    if (!plano.missing) return [id, { shape: 'rect', w: 0, h: 0, flat: plano.one(['suelo', 'pared', 'dintel'], 'el tipo'), ...alive }];
    const [kind, w, h] = Array.isArray(base.value) ? base.value : [];
    if (!SHAPES.includes(kind) || !Number.isFinite(w) || !Number.isFinite(h)) base.fail('se esperaba [rect o ellipse, ancho, alto]');
    return [id, { shape: kind, w, h, ...alive }];
  }));
}

/** `tipo: [x, y]`, o `tipo: {lugar: [x, y], estados: […]}` si cambia durante la partida. */
function placements(node: Node, types: string[], things: ThingReader, room?: string): FurniturePlacement[] {
  return node.list().flatMap((f) => {
    const pair = f.pair();
    if (!pair) return [];
    const [type, at] = pair;
    if (!types.includes(type)) f.fail(`no existe el mueble «${type}» en mobiliario.yaml`);
    if (Array.isArray(at.value)) return [{ type, ...at.point(), ...(room && { room }) }];
    const { lugar, estados } = at.fields(['lugar', 'estados']);
    return [{ type, ...things.read(lugar, estados, types), ...(room && { room }) }];
  });
}

type Scenery = Omit<MapData, 'spawn' | 'characters' | 'items'>;

export function compileMap(scenery: Node, rooms: Record<string, Node>, furniture: Record<string, FurnitureDef>, things: ThingReader, sounds: SoundReader, texts: Record<string, string>): Scenery {
  const s = scenery.fields(['tamano', 'cara_muro', 'suelos', 'muros', 'vallas', 'camino', 'losas', 'piscina', 'alrededores', 'pajaro']);
  const bird = s.pajaro.fields(['se_posa', 'se_va']);
  const types = Object.keys(furniture);
  const floor = (n: Node) => {
    const { tipo, zonas } = n.fields(['tipo', 'zonas']);
    return { type: tipo.text(), rects: zonas.list().map((z) => z.rect()) };
  };
  const [w, h] = s.tamano.numbers(2);
  const path = s.camino.fields(['ancho', 'lineas']);
  const zones: ZoneDef[] = [];
  const floors = s.suelos.list().map(floor);
  const placed: FurniturePlacement[] = [];
  const defs: RoomDef[] = Object.entries(rooms).map(([id, node]) => {
    const r = node.fields(['nombre', 'forma', 'luz', 'luz_de', 'aire_libre', 'ambiente', 'suelo', 'muebles']);
    texts[`room.${id}`] = r.nombre.text();
    if (r.luz.missing === r.luz_de.missing) node.fail('hace falta «luz» o «luz_de», una de las dos');
    if (!r.luz.missing) zones.push({ id, rects: r.luz.list().map((z) => z.rect()), ...(!r.aire_libre.missing && r.aire_libre.flag() && { open: true }), ...(!r.ambiente.missing && { ambience: sounds.one(r.ambiente, true) }) });
    else for (const n of [r.aire_libre, r.ambiente]) if (!n.missing) n.fail('va en la estancia que tiene «luz»');
    if (!r.suelo.missing) floors.push(floor(r.suelo));
    placed.push(...placements(r.muebles, types, things, id));
    return { id, zone: r.luz_de.missing ? id : r.luz_de.one(Object.keys(rooms), 'la estancia'), shapes: [shape(r.forma)] };
  });
  return {
    size: { w, h },
    wallFace: s.cara_muro.number(),
    rooms: defs.sort((a, b) => area(a) - area(b)),
    zones,
    floors,
    walls: s.muros.list().flatMap((n) => { const p = n.pair(); return p ? [{ style: p[0], rect: p[1].rect() }] : []; }),
    fences: s.vallas.list().map((n) => n.rect()),
    path: { width: path.ancho.number(), lines: path.lineas.list().map((l) => l.list().map((p) => p.numbers(2) as [number, number])) },
    decks: s.losas.list().map((n) => n.rect()),
    pool: s.piscina.rect(),
    bird: { lands: sounds.one(bird.se_posa), leaves: sounds.one(bird.se_va) },
    furniture: [...placements(s.alrededores, types, things), ...placed],
  };
}
