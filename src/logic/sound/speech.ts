/** De una frase a un balbuceo: qué vocal suena, cuándo y a qué altura. No se entiende, pero se sabe quién habla y cómo. */
import type { Syllable, Voice, Vowel } from './types.ts';

/** Peldaños de la escala, por debajo y por encima del tono de cada uno, por los que se mueve una voz. */
export const LOWEST = -2;
export const HIGHEST = 4;
/** Al hablar se sube y se baja un poco. Al final de la frase manda el signo. */
const SWAY = [0, 1, 0, -1, 1, 0, -1];
const ENDING: Record<string, number> = { '?': 3, '!': 1, '.': -2, '…': -1 };

/** `á`, `ü`, `Y` → `a`, `u`, `i`. Lo que no es vocal, nada. */
function vowelOf(letter: string): Vowel | undefined {
  const plain = letter.normalize('NFD')[0].toLowerCase();
  if (plain === 'y') return 'i';
  return 'aeiou'.includes(plain) ? plain as Vowel : undefined;
}

/** Varias vocales seguidas son una sola sílaba, y manda la más abierta: «qué» suena a «e». */
function strongest(letters: string[], from: number): Vowel {
  const run: Vowel[] = [];
  for (let i = from, v; i < letters.length && (v = vowelOf(letters[i])); i++) run.push(v);
  return run.find((v) => 'aeo'.includes(v)) ?? run[0];
}

/** Lo que va entre paréntesis lo cuenta el narrador: no lo dice nadie. */
function spoken(letters: string[]): string[] {
  let narrating = false;
  return letters.map((letter) => {
    if (letter === '(') narrating = true;
    const said = narrating ? ' ' : letter;
    if (letter === ')') narrating = false;
    return said;
  });
}

/** `lettersPerSecond`: a la velocidad a la que se escribe la frase. */
export function babble(text: string, { rhythm, tune }: Voice, lettersPerSecond: number): Syllable[] {
  const letters = spoken([...text]);
  const found: { index: number; vowel: Vowel }[] = [];
  letters.forEach((letter, index) => {
    const vowel = vowelOf(letter);
    if (!vowel || (index > 0 && vowelOf(letters[index - 1]))) return;
    const last = found.at(-1);
    // Se escribe más deprisa de lo que se habla: las que no caben se saltan.
    if (!last || (index - last.index) / lettersPerSecond >= rhythm) found.push({ index, vowel: strongest(letters, index) });
  });
  return found.map(({ index, vowel }, n) => {
    const end = letters.findIndex((l, i) => i > index && l in ENDING);
    const isLast = end >= 0 && (found[n + 1]?.index ?? Infinity) > end;
    const step = isLast ? ENDING[letters[end]] : SWAY[n % SWAY.length] + (letters[end] === '!' ? 1 : 0);
    return { at: index / lettersPerSecond, vowel, pitch: tune[step - LOWEST] };
  });
}
