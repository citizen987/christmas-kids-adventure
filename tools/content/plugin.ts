/**
 * Complemento de Vite: el módulo `virtual:contenido` es todo `data/`, comprobado y listo para usar.
 * Al móvil no llega ni YAML ni el código que lo lee. Si hay un error en los datos, no se compila.
 */
import type { Plugin } from 'vite';
import { compile } from './compile.ts';
import { DATA, files } from './read.ts';

export function content(): Plugin {
  const id = 'virtual:contenido';
  return {
    name: 'contenido',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(source) {
      if (source !== `\0${id}`) return undefined;
      for (const f of files()) this.addWatchFile(DATA + f);
      return `export default ${JSON.stringify(compile())};`;
    },
  };
}
