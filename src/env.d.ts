/// <reference types="vite/client" />
declare const __APP_VERSION__: string;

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
