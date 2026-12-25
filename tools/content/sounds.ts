/** Sonidos: `data/sonidos.yaml`. Las notas se escriben por su nombre y aquí se pasan a hercios. */
import { duration } from '../../src/logic/sound/synth.ts';
import { CUES, type Instrument, type Note, type Sound, type SoundData } from '../../src/logic/sound/types.ts';
import type { Node } from './check.ts';

const SEMITONES: Record<string, number> = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
/** Más graves, el altavoz de un móvil casi no las da; más agudas, molestan. */
const OCTAVES = [4, 5, 6, 7];
const MAX_SECONDS = 2.5;

function positive(node: Node, max = Infinity): number {
  const n = node.number();
  if (!node.missing && !(n > 0 && n <= max)) node.fail(max === Infinity ? 'tiene que ser mayor que 0' : `tiene que estar entre 0 y ${max}`);
  return n;
}

const ms = (node: Node) => positive(node) / 1000;

function readInstrument(node: Node): Instrument {
  const i = node.fields(['ondas', 'ataque', 'apagado', 'soplo']);
  if (i.ondas.missing && i.soplo.missing) node.fail('necesita «ondas», «soplo» o las dos cosas');
  const instrument: Instrument = { partials: i.ondas.list().map((w) => w.numbers(3) as [number, number, number]), attack: 0, decay: 0 };
  if (!i.ondas.missing) Object.assign(instrument, { attack: ms(i.ataque), decay: ms(i.apagado) });
  if (!i.soplo.missing) {
    const s = i.soplo.fields(['de', 'a', 'fuerza', 'ataque', 'apagado']);
    instrument.noise = { from: positive(s.de), to: positive(s.a), gain: positive(s.fuerza), attack: ms(s.ataque), decay: ms(s.apagado) };
  }
  return instrument;
}

/** `sol5` → 783,99. La nota tiene que ser de la escala: así todo suena bien junto. */
function readPitch(node: Node, scale: string[]): number {
  const text = node.text();
  const [, name, octave] = /^([a-z]+)(\d)$/.exec(text) ?? [];
  if (!scale.includes(name) || !OCTAVES.includes(Number(octave))) {
    if (text) node.fail(`«${text}» no vale. Es una nota de la escala (${scale.join(', ')}) y una octava del ${OCTAVES[0]} al ${OCTAVES.at(-1)}, como ${scale[0]}5`);
    return 440;
  }
  return 440 * 2 ** ((SEMITONES[name] - 9) / 12 + Number(octave) - 4);
}

export function compileSounds(file: Node): SoundData {
  const { escala, instrumentos, sonidos } = file.fields(['escala', 'instrumentos', 'sonidos']);
  const scale = escala.list().map((n) => n.one(Object.keys(SEMITONES), 'la nota'));
  const instruments = Object.fromEntries(Object.entries(instrumentos.fields()).map(([id, node]) => [id, readInstrument(node)]));

  const readNote = (node: Node): Note => {
    const n = node.fields(['con', 'nota', 'en', 'fuerza']);
    const instrument = n.con.one(Object.keys(instruments), 'el instrumento');
    const tuned = (instruments[instrument]?.partials.length ?? 0) > 0;
    if (!tuned && !n.nota.missing) n.nota.fail(`«${instrument}» no da notas`);
    const at = n.en.missing ? 0 : n.en.number() / 1000;
    if (at < 0) n.en.fail('no puede ser negativo');
    return { instrument, pitch: tuned ? readPitch(n.nota, scale) : 0, at, gain: n.fuerza.missing ? 1 : positive(n.fuerza, 1) };
  };
  const data: SoundData = { instruments, sounds: {} };
  for (const [id, node] of Object.entries(sonidos.fields([...CUES]))) {
    const s = node.fields(['volumen', 'variacion', 'notas']);
    const sound: Sound = {
      volume: positive(s.volumen, 1), variation: s.variacion.missing ? 0 : positive(s.variacion, 10) / 100, notes: s.notas.list().map(readNote),
    };
    data.sounds[id] = sound;
    if (sound.notes.length === 0) node.fail('hace falta al menos una nota');
    else if (sound.notes.every((n) => n.instrument in instruments) && duration(sound, data) > MAX_SECONDS) node.fail(`dura más de ${MAX_SECONDS} segundos`);
  }
  for (const cue of CUES) if (!(cue in data.sounds)) sonidos.fail(`falta «${cue}»`);
  return data;
}
