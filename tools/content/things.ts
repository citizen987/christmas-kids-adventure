/** Lo que se coloca en el escenario: su lugar y sus estados. */
import type { Facing, Flight, Thing, ThingState, Touched } from '../../src/logic/types.ts';
import type { Node } from './check.ts';
import type { ClauseReader } from './clauses.ts';
import type { SoundReader } from './sounds.ts';

const FACINGS: Record<string, Facing> = { abajo: 'down', arriba: 'up', izquierda: 'left', derecha: 'right' };

export class ThingReader {
  private readonly sounds: SoundReader;
  /** Las condiciones se leen al final: hablan de cosas que quizá aún no se han colocado. */
  private readonly waiting: { state: ThingState; si: Node }[] = [];

  constructor(sounds: SoundReader) {
    this.sounds = sounds;
  }

  /** `looks`: dibujos posibles, si se saben. Sin `lugar`, no está hasta que un estado se lo dé. */
  read(place: Node, states: Node, looks?: string[]): Thing {
    const list = states.list().map((node): ThingState => {
      const { si, lugar, oculto, dibujo, mira, pasea, al_tocarlo } = node.fields(['si', 'lugar', 'oculto', 'dibujo', 'mira', 'pasea', 'al_tocarlo']);
      if (si.list().length === 0) node.fail('falta «si»: cuándo está así');
      if (lugar.missing && oculto.missing && dibujo.missing && mira.missing && pasea.missing && al_tocarlo.missing) node.fail('no cambia nada. Puede llevar lugar, oculto, dibujo, mira, pasea o al_tocarlo');
      const state: ThingState = {
        when: [],
        ...(!lugar.missing && lugar.point()),
        ...(!oculto.missing && { hidden: oculto.flag() }),
        ...(!dibujo.missing && { look: looks ? dibujo.one(looks, 'el dibujo') : dibujo.text() }),
        ...(!mira.missing && { facing: FACINGS[mira.one(Object.keys(FACINGS), 'la dirección')] }),
        ...(!pasea.missing && { roams: pasea.number() }),
        ...(!al_tocarlo.missing && { touched: readTouched(al_tocarlo, this.sounds) }),
      };
      this.waiting.push({ state, si });
      return state;
    });
    if (place.missing && !list.some((s) => s.x !== undefined)) place.fail('falta el lugar');
    return { ...(place.missing ? { x: 0, y: 0, hidden: true } : place.point()), ...(list.length > 0 && { states: list }) };
  }

  finish(clauses: ClauseReader): void {
    for (const { state, si } of this.waiting) state.when = clauses.conditions(si);
  }
}

/** Qué hace un personaje al tocarlo. */
export function readTouched(node: Node, sounds: SoundReader): Touched {
  const { suena, quieto, disimula } = node.fields(['suena', 'quieto', 'disimula']);
  return { ...(!suena.missing && { sound: sounds.one(suena) }), ...(!quieto.missing && quieto.flag() && { still: true }), ...(!disimula.missing && disimula.flag() && { blends: true }) };
}

/** Desde dónde y por dónde corre a esconderse alguien. */
export function readFlight(node: Node, sounds: SoundReader): Flight {
  const { desde, por, suena } = node.fields(['desde', 'por', 'suena']);
  return { from: desde.point(), path: por.list().map((p) => p.point()), sound: sounds.one(suena) };
}
