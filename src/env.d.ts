/// <reference types="vite/client" />
declare const __APP_VERSION__: string;
/** Distingue una compilación de otra. */
declare const __BUILD__: string;
/** ¿Se guarda el juego en el móvil? */
declare const __OFFLINE__: boolean;

/** Lo genera `assets/scripts/atlas.mjs` a partir de `assets/graficos/`. */
declare module 'virtual:atlas' {
  export const url: string;
  export const frames: Record<string, { frame: { x: number; y: number; w: number; h: number }; top: number }>;
}

/** Lo genera `tools/content/plugin.ts` a partir de `data/`. */
declare module 'virtual:contenido' {
  const content: import('./logic/types.ts').Content;
  export default content;
}
