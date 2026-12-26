/** Música: `data/musica.yaml`. La partitura se escribe con nombres de notas y aquí se pone cada una en su segundo. */
import { TUNES, type Note, type Tune, type TuneId } from '../../src/logic/sound/types.ts';
import type { Node } from './check.ts';
import type { SoundReader } from './sounds.ts';

/** El primer golpe de cada compás se marca un poco. */
const OFFBEAT = 0.82;
/** Huecos por pulso. */
const SLOTS = 2;

/** Los compases de una línea, cada uno con sus huecos. */
function readBars(node: Node, slots: number): string[][] {
  const bars = node.text().split('|').map((b) => b.trim().split(/\s+/).filter(Boolean)).filter((b) => b.length);
  bars.forEach((b, i) => { if (b.length !== slots) node.fail(`el compás ${i + 1} tiene ${b.length} huecos y deberían ser ${slots}: «${b.join(' ')}»`); });
  return bars;
}

/** `bars`: compases de la parte. Las notas van en segundos desde que empieza. */
function readPart(node: Node, slots: number, seconds: number, sounds: SoundReader): { bars: number; notes: Note[] } {
  const lines = node.list().map((l) => {
    const { con, fuerza, notas } = l.fields(['con', 'fuerza', 'notas']);
    return { notas, instrument: sounds.instrument(con), gain: fuerza.missing ? 1 : fuerza.number(), written: readBars(notas, slots) };
  });
  const bars = Math.max(0, ...lines.map((l) => l.written.length));
  if (bars === 0) node.fail('no tiene notas');
  const notes = lines.flatMap(({ notas, instrument, gain, written }) => {
    if (written.length && bars % written.length) notas.fail(`sus ${written.length} compases no caben un número justo de veces en los ${bars} de la parte`);
    const pitches = written.map((bar) => bar.map((slot) => (slot === '-' ? [] : slot.split('+').map((name) => sounds.musicPitch(notas, name)))));
    return Array.from({ length: written.length ? bars : 0 }, (_, bar) => pitches[bar % pitches.length].flatMap((chord, slot) =>
      chord.map((pitch): Note => ({ instrument, pitch, at: (bar * slots + slot) * seconds, gain: gain * (slot === 0 ? 1 : OFFBEAT) })))).flat();
  });
  return { bars, notes };
}

function readTune(node: Node, sounds: SoundReader): Tune {
  const t = node.fields(['volumen', 'pulsos', 'compas', 'orden', 'descanso', 'luego', 'partes']);
  const [volume, beats, tempo] = [t.volumen.number(), t.compas.number(), t.pulsos.number()];
  if (!(volume > 0 && volume <= 0.2)) t.volumen.fail('la música va de fondo: entre 0 y 0.2');
  if (!(tempo >= 40 && tempo <= 200)) t.pulsos.fail('tiene que estar entre 40 y 200');
  const slots = beats * SLOTS;
  const seconds = 60 / (tempo || 60) / SLOTS;
  const parts = Object.fromEntries(Object.entries(t.partes.fields()).map(([id, part]) => [id, readPart(part, slots, seconds, sounds)]));
  let length = 0;
  const notes: Note[] = [];
  const order = t.orden.list().map((n) => n.one(Object.keys(parts), 'la parte'));
  for (const id of Object.keys(parts)) if (!order.includes(id)) t.orden.fail(`falta la parte «${id}»: no sonaría nunca`);
  for (const id of order) {
    if (!(id in parts)) continue;
    for (const n of parts[id].notes) notes.push({ ...n, at: n.at + length });
    length += parts[id].bars * slots * seconds;
  }
  // Diezmilésimas: de sobra para el oído, y ocupa menos.
  const short = (n: number) => Math.round(n * 1e4) / 1e4;
  const then = t.luego.missing ? undefined : t.luego.one([...TUNES], 'la pieza') as TuneId;
  return { volume, ...(then && { then }), length: short(length + t.descanso.number()), notes: notes.map((n) => ({ ...n, pitch: short(n.pitch), at: short(n.at), gain: short(n.gain) })).sort((a, b) => a.at - b.at) };
}

export function compileMusic(file: Node, sounds: SoundReader): Record<TuneId, Tune> {
  const pieces = file.fields([...TUNES]);
  return Object.fromEntries(TUNES.map((id) => [id, readTune(pieces[id], sounds)])) as Record<TuneId, Tune>;
}
