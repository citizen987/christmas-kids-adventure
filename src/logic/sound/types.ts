/** Forma de los sonidos ya compilados. Se escriben en `data/sonidos.yaml`. */

/** Momentos de la interfaz que suenan. Los del mundo no están aquí: los nombran los datos. Cada uno necesita su sonido, con el mismo nombre, en los datos. */
export const CUES = [
  'boton', 'principal', 'volver', 'elegir', 'destello', 'peligro', 'pausa', 'campana',
  'sacar', 'guardar', 'carta', 'pasar',
  'objeto', 'tesoro', 'final',
] as const;
export type Cue = (typeof CUES)[number];

/** Volumen de los sonidos. La música tendrá el suyo aparte. */
export const LEVELS = ['normal', 'suave', 'no'] as const;
export type Level = (typeof LEVELS)[number];

/** Soplo filtrado: papel, nieve o el golpe de una maza. El filtro va de `from` a `to`, en hercios. */
export interface Noise { from: number; to: number; gain: number; attack: number; decay: number }
/** Los tiempos van en segundos; `decay` es lo que tarda en dejar de oírse. */
export interface Instrument {
  /** Ondas que forman el timbre: altura respecto a la nota, fuerza y duración respecto a `decay`. */
  partials: [ratio: number, gain: number, decay: number][];
  attack: number;
  decay: number;
  noise?: Noise;
  /** La altura se desliza mientras suena: ladridos, gotas. Respecto a la nota. */
  glide?: [from: number, to: number];
}
export interface Note { instrument: string; /** En hercios; 0 si el instrumento solo sopla. */ pitch: number; at: number; gain: number }
export interface Sound {
  /** Pico de la onda, de 0 a 1. */
  volume: number;
  /** Cuánto cambia el tono cada vez, para que no canse: 0.02 es un 2 %. */
  variation: number;
  /** Si se repite sin fin, cuánto dura cada vuelta, en segundos. */
  loop?: number;
  notes: Note[];
}
export interface SoundData { instruments: Record<string, Instrument>; sounds: Record<string, Sound> }
