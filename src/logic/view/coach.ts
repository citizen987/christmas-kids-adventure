/**
 * Enseña los gestos de uno en uno, sin prisa y una sola vez. No enseña los que ya se han descubierto.
 * Solo decide qué pista toca: no sabe cómo se ve ni qué gestos son.
 */

/** Segundos de juego tranquilo antes de la primera pista y entre una y otra. */
const FIRST = 4;
const BETWEEN = 12;
/** Lo que dura si no se hace el gesto. */
const LASTS = 9;

export class Coach<Hint extends string> {
  private showing: Hint | null = null;
  private wait = FIRST;
  private readonly known: Set<Hint>;

  /** `onLearned` recibe los que no hay que volver a enseñar. */
  constructor(private readonly hints: readonly Hint[], known: readonly Hint[], private readonly onLearned: (known: Hint[]) => void) {
    this.known = new Set(known);
  }

  /** `free`: nada más reclama la atención. Si no, la pista se esconde y espera. Devuelve la que toca enseñar. */
  update(seconds: number, free: boolean): Hint | null {
    if (!free) return null;
    this.wait -= seconds;
    if (this.wait > 0) return this.showing;
    if (this.showing) this.learn(this.showing);
    else {
      this.showing = this.hints.find((h) => !this.known.has(h)) ?? null;
      this.wait = LASTS;
    }
    return this.showing;
  }

  /** Se ha hecho el gesto, con pista o sin ella. */
  learn(hint: Hint): void {
    if (this.showing === hint) {
      this.showing = null;
      this.wait = BETWEEN;
    }
    if (this.known.has(hint)) return;
    this.known.add(hint);
    this.onLearned([...this.known]);
  }
}
