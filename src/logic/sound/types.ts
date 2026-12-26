/** Forma de los sonidos ya compilados. Se escriben en `data/sonidos.yaml`. */

/** Momentos de la interfaz que suenan. Los del mundo no están aquí: los nombran los datos. Cada uno necesita su sonido, con el mismo nombre, en los datos. */
export const CUES = [
  'boton', 'principal', 'volver', 'elegir', 'destello', 'peligro', 'pausa', 'campana', 'walkie',
  'toque', 'sacar', 'guardar', 'carta', 'pasar',
  'objeto', 'tesoro', 'final',
] as const;
export type Cue = (typeof CUES)[number];

/** Volumen. Los sonidos, la música y la vibración tienen cada uno el suyo. */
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

export const VOWELS = ['a', 'e', 'i', 'o', 'u'] as const;
export type Vowel = (typeof VOWELS)[number];
/** Lo común a todas las voces. */
export interface SpeechData {
  volume: number;
  /** Lo que dura una sílaba, en segundos. */
  length: number;
  /** Los tres tonos que distinguen cada vocal, en hercios, para una persona adulta. */
  vowels: Record<Vowel, number[]>;
  /** Lo que balbucea alguien cuando se le toca. */
  call: string;
}
/** Cómo habla alguien. Se escribe en `data/personajes.yaml`. */
export interface Voice {
  /** Su nota de siempre, en hercios. */
  pitch: number;
  /** Tamaño de la boca: más de 1, pequeña y clara; menos, grande y oscura. */
  timbre: number;
  /** Segundos entre sílabas, como mínimo. */
  rhythm: number;
  /** Alturas respecto a `pitch` por las que se mueve, de grave a aguda. Todas son notas de la escala. */
  tune: number[];
}
export interface Syllable { at: number; vowel: Vowel; /** Respecto al tono de la voz. */ pitch: number }

/** Las piezas de música. Cada una necesita la suya, con el mismo nombre, en `data/musica.yaml`. */
export const TUNES = ['menu', 'casa', 'fiesta'] as const;
export type TuneId = (typeof TUNES)[number];
export interface Tune {
  /** Pico de una nota con toda su fuerza, de 0 a 1. */
  volume: number;
  /** Lo que dura una vuelta con su descanso, en segundos. */
  length: number;
  /** De la primera a la última. */
  notes: Note[];
  /** La que suena después. Sin ella, se repite. */
  then?: TuneId;
}

export interface SoundData {
  instruments: Record<string, Instrument>;
  sounds: Record<string, Sound>;
  speech: SpeechData;
  /** Voz de cada personaje. Quien no tiene, como los perros, no balbucea. */
  voices: Record<string, Voice>;
}
