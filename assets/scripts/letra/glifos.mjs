/**
 * Letras de la fuente «Cuento», dibujadas a mano: `#` es un píxel. Mayúsculas de 7 píxeles y
 * minúsculas de 5. Las filas van de arriba abajo y terminan en la línea de base, salvo que
 * `BAJA` diga cuántas quedan por debajo.
 */
const leer = (texto) => texto.trim().split(/\n\s*\n/).flatMap((bloque) => {
  const [letras, ...filas] = bloque.split('\n').map((f) => f.trim());
  const columnas = filas.map((f) => f.split(/\s+/));
  return letras.split(/\s+/).map((letra, i) => [letra, columnas.map((f) => f[i])]);
});

const BASE = Object.fromEntries(leer(`
A     B     C     D     E    F    G     H     I
.###. ####. .###. ####. #### #### .###. #...# ###
#...# #...# #...# #...# #... #... #...# #...# .#.
#...# #...# #.... #...# #... #... #.... #...# .#.
##### ####. #.... #...# ###. ###. #.### ##### .#.
#...# #...# #.... #...# #... #... #...# #...# .#.
#...# #...# #...# #...# #... #... #...# #...# .#.
#...# ####. .###. ####. #### #... .###. #...# ###

J    K     L    M       N     O     P     Q     R
..## #...# #... #.....# #...# .###. ####. .###. ####.
...# #..#. #... ##...## ##..# #...# #...# #...# #...#
...# #.#.. #... #.#.#.# ##..# #...# #...# #...# #...#
...# ##... #... #..#..# #.#.# #...# ####. #...# ####.
...# #.#.. #... #.....# #..## #...# #.... #.#.# #.#..
#..# #..#. #... #.....# #..## #...# #.... #..#. #..#.
.##. #...# #### #.....# #...# .###. #.... .##.# #...#

S     T     U     V     W       X     Y     Z
.#### ##### #...# #...# #.....# #...# #...# #####
#.... ..#.. #...# #...# #.....# #...# #...# ....#
#.... ..#.. #...# #...# #.....# .#.#. .#.#. ...#.
.###. ..#.. #...# #...# #..#..# ..#.. ..#.. ..#..
....# ..#.. #...# .#.#. #.#.#.# .#.#. ..#.. .#...
....# ..#.. #...# .#.#. ##...## #...# ..#.. #....
####. ..#.. .###. ..#.. #.....# #...# ..#.. #####

a    c    e    m       n    o    r    s    u    v     w       x     z
.##. .### .##. ###.##. ###. .##. #.## .### #..# #...# #.....# #...# ####
...# #... #..# #..#..# #..# #..# ##.. #... #..# #...# #..#..# .#.#. ...#
.### #... #### #..#..# #..# #..# #... .##. #..# #...# #..#..# ..#.. .##.
#..# #... #... #..#..# #..# #..# #... ...# #..# .#.#. #..#..# .#.#. #...
.### .### .### #..#..# #..# .##. #... ###. .### ..#.. .##.##. #...# ####

b    d    f   h    k    l   t   i ı
#... ...# .## #... #... #. .#. # .
#... ...# #.. #... #... #. .#. . .
###. .### ### ###. #..# #. ### # #
#..# #..# #.. #..# #.#. #. .#. # #
#..# #..# #.. #..# ##.. #. .#. # #
#..# #..# #.. #..# #.#. #. .#. # #
###. .### #.. #..# #..# ## .## # #

g    p    q    y    j
.### ###. .### #..# ..#
#..# #..# #..# #..# ...
#..# #..# #..# #..# ..#
#..# #..# #..# #..# ..#
.### ###. .### .### ..#
...# #... ...# ...# #.#
.##. #... ...# .##. .#.

0     1   2     3     4     5     6     7     8     9
.###. .#. .###. ####. ...#. ##### .###. ##### .###. .###.
#...# ##. #...# ....# ..##. #.... #.... ....# #...# #...#
#...# .#. ....# ....# .#.#. ####. #.... ...#. #...# #...#
#...# .#. ..##. .###. #..#. ....# ####. ...#. .###. .####
#...# .#. .#... ....# ##### ....# #...# ..#.. #...# ....#
#...# .#. #.... ....# ...#. #...# #...# ..#.. #...# ....#
.###. ### ##### ####. ...#. .###. .###. ..#.. .###. .###.

. : ! ? / ( ) " ' * + - % & · _
. . # .###. ....# .# #. #.# # ..... ..... ... ##..# .##.. . .....
. . # #...# ...#. #. .# #.# # ..#.. ..... ... ##..# #..#. . .....
. # # ....# ...#. #. .# ... . #.#.# ..#.. ... ...#. .##.. . .....
. . # ..##. ..#.. #. .# ... . .###. ..#.. ### ..#.. .##.# # .....
. . # ..#.. .#... #. .# ... . #.#.# ##### ... .#... #..#. . .....
. # . ..... .#... #. .# ... . ..#.. ..#.. ... #..## #..#. . .....
# . # ..#.. #.... .# #. ... . ..... ..#.. ... #..## .##.# . #####

« » … – — ª º
...... ...... ..... .... ...... .## .#.
...... ...... ..... .... ...... #.# #.#
.#..#. #..#.. ..... .... ...... .## .#.
#..#.. .#..#. ..... #### ###### ... ...
.#..#. #..#.. ..... .... ...... ### ###
...... ...... ..... .... ...... ... ...
...... ...... #.#.# .... ...... ... ...

, ; ¡ ¿
.. .. # ..#..
.. .# . .....
.. .. # ..#..
.. .. # .##..
.# .# # #....
.# .# # #...#
#. #. # .###.
`));

const BAJA = { g: 2, p: 2, q: 2, y: 2, j: 2, ',': 2, ';': 2, '¡': 1, '¿': 1 };
const TILDES = { agudo: ['.#', '#.'], grave: ['#.', '.#'], dieresis: ['#.#', '...'], virgulilla: ['.#.#', '#.#.'], punto: [] };

/** Letra con su tilde centrada encima, con un píxel de aire. */
const conTilde = (letra, tilde) => {
  const filas = BASE[letra];
  const ancho = Math.max(filas[0].length, tilde[0].length);
  const centro = (fila, sobra) => '.'.repeat(Math.floor(sobra / 2)) + fila + '.'.repeat(Math.ceil(sobra / 2));
  return [...tilde.map((f) => centro(f, ancho - f.length)), '.'.repeat(ancho), ...filas.filter((f) => f.includes('#')).map((f) => centro(f, ancho - f.length))];
};
const cedilla = (letra) => { const w = BASE[letra][0].length; return [...BASE[letra], '..#'.padEnd(w, '.'), '.#.'.padEnd(w, '.')]; };

const COMPUESTAS = {
  agudo: { á: 'a', é: 'e', í: 'ı', ó: 'o', ú: 'u', Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' },
  grave: { à: 'a', è: 'e', ì: 'ı', ò: 'o', ù: 'u', À: 'A', È: 'E', Ì: 'I', Ò: 'O', Ù: 'U' },
  dieresis: { ä: 'a', ë: 'e', ï: 'ı', ö: 'o', ü: 'u', Ä: 'A', Ë: 'E', Ï: 'I', Ö: 'O', Ü: 'U' },
  virgulilla: { ñ: 'n', ã: 'a', õ: 'o', Ñ: 'N' },
};

/** `{ letra: { filas, baja } }`. */
export const GLIFOS = Object.fromEntries([
  ...Object.entries(BASE).map(([letra, filas]) => [letra, { filas, baja: BAJA[letra] ?? 0 }]),
  ...Object.entries(COMPUESTAS).flatMap(([tilde, letras]) => Object.entries(letras).map(([letra, base]) => [letra, { filas: conTilde(base, TILDES[tilde]), baja: 0 }])),
  ['ç', { filas: cedilla('c'), baja: 2 }], ['Ç', { filas: cedilla('C'), baja: 2 }],
  ['’', { filas: BASE["'"], baja: 0 }], ['‘', { filas: BASE["'"], baja: 0 }], ['“', { filas: BASE['"'], baja: 0 }], ['”', { filas: BASE['"'], baja: 0 }],
]);

/** Al engordar estas letras no se ensancha el hueco: son diagonales, ya anchas o un solo trazo. */
const SIN_ENSANCHAR = new Set([...'kfrtlijıíìï1.,:;!¡\'"’‘“”()-–—…/%+*·_«»mwMWvxVXYZKN&ªº47yITrçÇ', 'ç']);

/** Negrita: cada trazo mide dos píxeles. En las letras estrechas se abre antes el hueco para que no se cierre. */
export const negrita = (letra, { filas, baja }) => {
  const abierta = filas[0].length === 4 && !SIN_ENSANCHAR.has(letra) ? filas.map((f) => f.slice(0, 2) + f[1] + f.slice(2)) : filas;
  const ancha = abierta.map((f) => [...`${f}.`].map((p, i) => (p === '#' || f[i - 1] === '#' ? '#' : '.')).join(''));
  return { filas: ancha, baja };
};
