/// <reference types="vite/client" />
declare const __APP_VERSION__: string;

/** Lo genera `assets/scripts/atlas.mjs` a partir de `assets/graficos/`. */
declare module 'virtual:atlas' {
  export const url: string;
  export const frames: Record<string, { frame: { x: number; y: number; w: number; h: number }; top: number }>;
}
