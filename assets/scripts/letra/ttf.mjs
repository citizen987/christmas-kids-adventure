/** Escribe una fuente TrueType mínima a partir de letras de píxeles. */
export const EM = 10;
const U = 100;
const SUBE = 10;
const BAJA = 3;

const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((n, i) => b.writeUInt16BE(n & 0xffff, i * 2)); return b; };
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((n, i) => b.writeUInt32BE(n >>> 0, i * 4)); return b; };
const relleno = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const suma = (b) => { let s = 0; const r = relleno(b); for (let i = 0; i < r.length; i += 4) s = (s + r.readUInt32BE(i)) >>> 0; return s; };

/** Rectángulos `[x0, y0, x1, y1]` con la `y` hacia arriba: tramos de cada fila, unidos en vertical si coinciden. */
function rectangulos({ filas, baja }) {
  const hechos = [];
  let abiertos = [];
  filas.forEach((fila, j) => {
    const y = filas.length - baja - j;
    const nuevos = [...fila.matchAll(/#+/g)].map((m) => {
      const x0 = m.index;
      const x1 = x0 + m[0].length;
      const igual = abiertos.find((r) => r[0] === x0 && r[2] === x1);
      if (igual) { igual[1] = y - 1; return igual; }
      const r = [x0, y - 1, x1, y];
      hechos.push(r);
      return r;
    });
    abiertos = nuevos;
  });
  return hechos;
}

function contornos(glifo) {
  const rects = rectangulos(glifo);
  if (!rects.length) return { datos: Buffer.alloc(0), caja: [0, 0, 0, 0], n: 0 };
  const caja = [0, 1, 2, 3].map((k) => U * (k < 2 ? Math.min : Math.max)(...rects.map((r) => r[k])));
  const puntos = rects.flatMap(([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]]);
  const dif = (k) => puntos.map((p, i) => (p[k] - (puntos[i - 1]?.[k] ?? 0)) * U);
  return {
    caja, n: rects.length,
    datos: relleno(Buffer.concat([
      u16(rects.length, ...caja), u16(...rects.map((_, i) => i * 4 + 3)), u16(0),
      Buffer.alloc(puntos.length, 1), u16(...dif(0)), u16(...dif(1)),
    ])),
  };
}

/** `glifos` es `{ letra: { filas, baja } }`. Entre letra y letra queda un píxel. */
export function ttf(glifos, { familia, peso }) {
  const letras = Object.keys(glifos).filter((l) => l !== ' ').sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  const falta = { filas: ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '####'], baja: 0 };
  const vacia = { filas: ['...'], baja: 0 };
  // 0: letra que falta; 1: espacio; 2: espacio duro.
  const codigos = [null, 32, ...letras.map((l) => l.codePointAt(0))];
  const lista = [falta, vacia, ...letras.map((l) => glifos[l])].map((g) => ({ ...contornos(g), avance: (g.filas[0].length + 1) * U }));
  const pares = codigos.flatMap((c, i) => (c === null ? [] : c === 32 ? [[32, i], [160, i]] : [[c, i]])).sort((a, b) => a[0] - b[0]);

  let pos = 0;
  const loca = [0, ...lista.map((g) => (pos += g.datos.length))];
  const caja = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...lista.map((g) => g.caja[k])));
  const maximo = Math.max(...lista.map((g) => g.avance));
  const n = pares.length + 1;
  const pot = 2 ** Math.floor(Math.log2(n));
  const sub = Buffer.concat([
    u16(4, 16 + n * 8, 0, n * 2, pot * 2, Math.log2(pot), (n - pot) * 2),
    u16(...pares.map((p) => p[0]), 0xffff), u16(0), u16(...pares.map((p) => p[0]), 0xffff),
    u16(...pares.map(([c, i]) => i - c), 1), u16(...Array(n).fill(0)),
  ]);
  const estilo = peso >= 700 ? 'Bold' : 'Regular';
  const nombres = [[1, familia], [2, estilo], [3, `${familia} ${estilo}`], [4, `${familia} ${estilo}`], [5, 'Version 1.0'], [6, `${familia}-${estilo}`]]
    .map(([id, texto]) => [id, Buffer.from(texto, 'utf16le').swap16()]);
  let en = 0;
  const registros = nombres.map(([id, b]) => { const r = u16(3, 1, 0x409, id, b.length, en); en += b.length; return r; });

  const tablas = {
    'OS/2': Buffer.concat([
      u16(4, 600, peso, 5, 0, 650, 700, 0, 140, 650, 700, 0, 480, 50, 300, 0), Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from('CUEN'),
      u16(peso >= 700 ? 0x20 : 0x40, pares[0][0], pares.at(-1)[0], SUBE * U, -BAJA * U, 0, SUBE * U, BAJA * U), u32(1, 0), u16(5 * U, 7 * U, 0, 32, 1),
    ]),
    cmap: Buffer.concat([u16(0, 1, 3, 1), u32(12), sub]),
    glyf: Buffer.concat(lista.map((g) => g.datos)),
    head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, EM * U), Buffer.alloc(16), u16(...caja, peso >= 700 ? 1 : 0, 8, 2, 1, 0)]),
    hhea: Buffer.concat([u32(0x10000), u16(SUBE * U, -BAJA * U, 0, maximo, 0, 0, caja[2], 1, 0, 0, 0, 0, 0, 0, 0, lista.length)]),
    hmtx: Buffer.concat(lista.map((g) => u16(g.avance, g.caja[0]))),
    loca: u32(...loca),
    maxp: Buffer.concat([u32(0x10000), u16(lista.length, Math.max(...lista.map((g) => g.n)) * 4, Math.max(...lista.map((g) => g.n)), 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)]),
    name: Buffer.concat([u16(0, nombres.length, 6 + nombres.length * 12), ...registros, ...nombres.map((x) => x[1])]),
    post: Buffer.concat([u32(0x30000, 0), u16(-150, 100), u32(0, 0, 0, 0, 0)]),
  };
  const claves = Object.keys(tablas);
  let desde = 12 + claves.length * 16;
  const indice = claves.map((k) => { const t = tablas[k]; const r = Buffer.concat([Buffer.from(k.padEnd(4)), u32(suma(t), desde, t.length)]); desde += relleno(t).length; return r; });
  const fuente = Buffer.concat([u32(0x10000), u16(claves.length, 128, 3, claves.length * 16 - 128), ...indice, ...claves.map((k) => relleno(tablas[k]))]);
  const cabecera = 12 + claves.length * 16 + claves.slice(0, claves.indexOf('head')).reduce((s, k) => s + relleno(tablas[k]).length, 0);
  fuente.writeUInt32BE((0xb1b0afba - suma(fuente)) >>> 0, cabecera + 8);
  return fuente;
}
