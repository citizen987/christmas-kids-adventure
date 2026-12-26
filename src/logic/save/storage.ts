import type { Game } from '../game.ts';
import { parseState } from './parse.ts';
import { LEVELS, type Level } from '../sound/types.ts';
import type { GameState } from './state.ts';

export const SAVE_KEY = 'christmas-kids-adventure:partida';
export const SETTINGS_KEY = 'christmas-kids-adventure:ajustes';

export interface Settings {
  text: 'normal' | 'grande';
  speed: 'normal' | 'rapida';
  sound: Level;
  music: Level;
  vibration: Level;
  /** Gestos que ya no hay que enseñar. Es del móvil y no de la partida. */
  gestures: string[];
  /** Sin elegir, se usa el del móvil. */
  language?: string;
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Almacén de reserva para cuando el navegador no deja guardar. */
export function memoryStore(): Store {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

/** Usa localStorage solo si de verdad funciona (hay navegadores que lo bloquean). */
export function openStore(getStorage: () => Store): { store: Store; persistent: boolean } {
  try {
    const store = getStorage();
    const probe = `${SAVE_KEY}:prueba`;
    store.setItem(probe, '1');
    store.removeItem(probe);
    return { store, persistent: true };
  } catch {
    return { store: memoryStore(), persistent: false };
  }
}

type LoadResult = { status: 'empty' | 'damaged' } | { status: 'ok'; state: GameState };

export class SaveManager {
  constructor(private readonly store: Store, private readonly game: Game) {}

  private read(key: string): unknown {
    const text = this.store.getItem(key);
    if (text === null || text.trim() === '') return undefined;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  load(): LoadResult {
    const raw = this.read(SAVE_KEY);
    if (raw === undefined) return { status: 'empty' };
    const state = parseState(raw, this.game);
    return state ? { status: 'ok', state } : { status: 'damaged' };
  }

  /** Devuelve `false` si no se pudo escribir (por ejemplo, sin espacio). */
  save(state: GameState): boolean {
    try {
      this.store.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  clear(): void {
    this.store.removeItem(SAVE_KEY);
  }

  loadSettings(): Settings {
    const raw = this.read(SETTINGS_KEY) as Partial<Settings> | null | undefined;
    return {
      text: raw?.text === 'grande' ? 'grande' : 'normal',
      speed: raw?.speed === 'rapida' ? 'rapida' : 'normal',
      sound: LEVELS.find((l) => l === raw?.sound) ?? 'normal',
      music: LEVELS.find((l) => l === raw?.music) ?? 'normal',
      vibration: LEVELS.find((l) => l === raw?.vibration) ?? 'normal',
      gestures: Array.isArray(raw?.gestures) ? raw.gestures.filter((g) => typeof g === 'string') : [],
      ...(this.game.languages.includes(raw?.language ?? '') && { language: raw!.language }),
    };
  }

  saveSettings(settings: Settings): void {
    try {
      this.store.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Sin espacio: los ajustes siguen valiendo hasta cerrar.
    }
  }
}
