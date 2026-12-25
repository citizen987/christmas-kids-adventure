/**
 * Dibuja los gráficos en `assets/graficos/`, un PNG por dibujo.
 * `npm run assets` los rehace todos; `npm run assets -- roman sofa`, solo esos.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { compile } from '../../tools/content/compile.ts';
import { Lienzo } from './lienzo.mjs';
import { objetos, efectos } from './efectos.mjs';
import { escenario } from './escenario/index.mjs';
import { interfaz } from './interfaz/index.mjs';
import { jardin } from './jardin.mjs';
import { personajes } from './personajes.mjs';
import { GLIFOS, negrita } from './letra/glifos.mjs';
import { ttf } from './letra/ttf.mjs';
import { muebles } from './muebles/index.mjs';

const pedidos = process.argv.slice(2);
const raiz = new URL('../../', import.meta.url);
let total = 0;
const guardar = (ruta, dibujo, siempre = false) => {
  const id = ruta.split('/').at(-1).replace('.png', '');
  if (!siempre && pedidos.length && !pedidos.includes(id)) return;
  const destino = new URL(ruta, raiz);
  mkdirSync(new URL('.', destino), { recursive: true });
  writeFileSync(destino, dibujo.png());
  total++;
};

/** Solo los muebles colocables: los que figuran en `data/mobiliario.yaml`. */
const colocables = compile().furniture;
const enUso = (dibujos) => Object.fromEntries(Object.entries(dibujos).filter(([id]) => id in colocables));

const grupos = { personaje: personajes(), mueble: enUso({ ...muebles(), ...jardin() }), objeto: objetos(), efecto: efectos() };
for (const [grupo, dibujos] of Object.entries(grupos)) {
  for (const [id, dibujo] of Object.entries(dibujos)) guardar(`assets/graficos/${grupo}/${id}.png`, dibujo);
}
// Siempre, porque lleva pintadas las alfombras, los cuadros y la sombra de cada mueble.
guardar('assets/graficos/escenario.png', escenario(), true);

// Icono de la página: el Pelusón ampliado sobre fondo rojo.
const icono = new Lienzo(192, 192).rect(0, 0, 192, 192, '#c8323c');
const hoja = grupos.personaje.peluson;
const [w, h] = [hoja.w / 4, hoja.h / 3];
for (let j = 0; j < h * 6; j++) for (let i = 0; i < w * 6; i++) {
  const o = (Math.floor(j / 6) * hoja.w + Math.floor(i / 6)) * 4;
  if (hoja.data[o + 3]) icono.data.set(hoja.data.subarray(o, o + 4), ((j + 12) * 192 + i + 18) * 4);
}
guardar('public/icono.png', icono);

// La interfaz la usa el CSS, no Phaser: va fuera de `graficos/` para que no entre en el atlas.
for (const [id, dibujo] of Object.entries(interfaz())) guardar(`assets/interfaz/${id}.png`, dibujo);
if (!pedidos.length || pedidos.includes('letra')) {
  const gorda = Object.fromEntries(Object.entries(GLIFOS).map(([letra, glifo]) => [letra, negrita(letra, glifo)]));
  writeFileSync(new URL('assets/interfaz/cuento.ttf', raiz), ttf(GLIFOS, { familia: 'Cuento', peso: 400 }));
  writeFileSync(new URL('assets/interfaz/cuento-negrita.ttf', raiz), ttf(gorda, { familia: 'Cuento', peso: 700 }));
}
console.log(`${total} dibujos guardados`);
