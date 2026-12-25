export type Texts = Record<string, string>;

/** Primer idioma disponible de los que prefiere quien juega (`ca-ES` vale como `ca`); si no hay, el original. */
export function pickLanguage(preferred: readonly string[], available: string[]): string {
  return preferred.map((p) => p.toLowerCase().split('-')[0]).find((p) => available.includes(p)) ?? available[0];
}

/** Da los textos en el idioma elegido. Una clave que falta se muestra tal cual, para que se vea el error. */
export class Translator {
  constructor(private readonly texts: Record<string, Texts>, public language: string) {}

  readonly t = (key: string, params: Record<string, string | number> = {}): string =>
    (this.texts[this.language][key] ?? key).replace(/\{(\w+)\}/g, (all, name: string) =>
      name in params ? String(params[name]) : all,
    );
}
