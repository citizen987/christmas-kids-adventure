/** Dibuja todos los gráficos y los empaqueta en `assets/graficos/atlas.png` y `atlas.json`. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { Lienzo } from './lienzo.mjs';
import { suelos } from './suelos.mjs';
import { personajes } from './personajes.mjs';
import { muebles, objetos, efectos } from './muebles.mjs';

const ANCHO = 512;
const grupos = { suelo: suelos(), personaje: personajes(), mueble: muebles(), objeto: objetos(), efecto: efectos() };
const piezas = Object.entries(grupos).flatMap(([g, all]) => Object.entries(all).map(([id, c]) => [`${g}/${id}`, c]));
// De mayor a menor altura, en estantes.
piezas.sort((a, b) => b[1].h - a[1].h || (a[0] < b[0] ? -1 : 1));

let x = 0;
let y = 0;
let fila = 0;
const frames = {};
for (const [id, c] of piezas) {
  if (x + c.w > ANCHO) { x = 0; y += fila + 1; fila = 0; }
  frames[id] = { frame: { x, y, w: c.w, h: c.h } };
  x += c.w + 1;
  fila = Math.max(fila, c.h);
}
const alto = y + fila;
const hoja = new Lienzo(ANCHO, alto);
for (const [id, c] of piezas) hoja.paste(c, frames[id].frame.x, frames[id].frame.y);

const destino = new URL('../graficos/', import.meta.url);
mkdirSync(destino, { recursive: true });
writeFileSync(new URL('atlas.png', destino), hoja.png());
const lineas = Object.keys(frames).sort().map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(frames[id])}`);
writeFileSync(new URL('atlas.json', destino),
  `{\n  "frames": {\n${lineas.join(',\n')}\n  },\n  "meta": { "image": "atlas.png", "size": { "w": ${ANCHO}, "h": ${alto} }, "scale": "1" }\n}\n`);
console.log(`${piezas.length} dibujos en ${ANCHO}×${alto}`);

// Icono de la página: el Pelusón ampliado sobre fondo rojo.
const icono = new Lienzo(192, 192).rect(0, 0, 192, 192, '#c8323c');
const p = grupos.personaje['peluson/down/0'];
for (let j = 0; j < p.h * 6; j++) for (let i = 0; i < p.w * 6; i++) {
  const o = (Math.floor(j / 6) * p.w + Math.floor(i / 6)) * 4;
  if (p.data[o + 3]) icono.data.set(p.data.subarray(o, o + 4), ((j + 12) * 192 + i + 18) * 4);
}
writeFileSync(new URL('../../public/icono.png', import.meta.url), icono.png());
