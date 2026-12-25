export type Texts = Record<string, string>;
export type Translate = (key: string, params?: Record<string, string | number>) => string;

/** Una clave que falta se muestra tal cual, para que se vea el error sin romper el juego. */
export function createTranslate(texts: Texts): Translate {
  return (key, params = {}) =>
    (texts[key] ?? key).replace(/\{(\w+)\}/g, (all, name: string) =>
      name in params ? String(params[name]) : all,
    );
}
