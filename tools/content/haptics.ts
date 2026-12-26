/** Vibraciones: `data/vibraciones.yaml`. Los límites cuidan que ninguna se convierta en un zumbido. */
import { duration } from '../../src/logic/haptics/pattern.ts';
import { TOUCHES, type HapticData, type Pattern } from '../../src/logic/haptics/types.ts';
import { CUES } from '../../src/logic/sound/types.ts';
import type { Node } from './check.ts';

/** Un pulso más corto no se nota; más largo, zumba. */
const PULSE = [20, 100];
/** Con menos silencio, dos pulsos se notan como uno. */
const PAUSE = [40, 200];
const LONGEST = 500;
const IMPORTANCES = [1, 2, 3];

function readPattern(node: Node): Pattern {
  const p = node.fields(['importancia', 'pulsos']);
  const importance = p.importancia.number();
  if (!p.importancia.missing && !IMPORTANCES.includes(importance)) p.importancia.fail('tiene que ser 1, 2 o 3');
  const steps = p.pulsos.list();
  const pulses = steps.map((n) => n.number());
  if (pulses.length % 2 === 0) p.pulsos.fail('hace falta un número impar: vibra, calla, vibra…');
  pulses.forEach((ms, i) => {
    const [least, most] = i % 2 ? PAUSE : PULSE;
    if (!(ms >= least && ms <= most)) steps[i].fail(`${i % 2 ? 'un silencio' : 'un pulso'} dura entre ${least} y ${most}`);
  });
  if (duration(pulses) > LONGEST) p.pulsos.fail(`dura más de ${LONGEST} milésimas`);
  return { importance, pulses };
}

export function compileHaptics(file: Node): HapticData {
  const { patrones, momentos } = file.fields(['patrones', 'momentos']);
  const patterns = Object.fromEntries(Object.entries(patrones.fields()).map(([id, node]) => [id, readPattern(node)]));
  const moments = Object.fromEntries(Object.entries(momentos.fields([...CUES, ...TOUCHES])).map(([id, node]) => [id, node.one(Object.keys(patterns), 'el patrón')]));
  // Los demás suenan aunque no vibren; estos, si faltan, no harían nada.
  for (const touch of TOUCHES) if (!(touch in moments)) momentos.fail(`falta «${touch}»`);
  for (const id of Object.keys(patterns)) if (!Object.values(moments).includes(id)) patrones.fail(`«${id}» no se usa en ningún momento`);
  return { patterns, moments };
}
