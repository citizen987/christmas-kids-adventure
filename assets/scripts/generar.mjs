/**
 * Dibuja los gráficos en `assets/graficos/`, un PNG por dibujo.
 * `npm run assets` los rehace todos; `npm run assets -- roman sofa`, solo esos.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { compile } from '../../tools/content/compile.ts';
import { Lienzo } from './lienzo.mjs';
import { objetos, efectos } from './efectos.mjs';
import { alrededores } from './escenario/alrededores.mjs';
import { escenario } from './escenario/index.mjs';
import { vallas } from './escenario/vallas.mjs';
import { interfaz } from './interfaz/index.mjs';
import { jardin } from './jardin.mjs';
import { personajes, retratos } from './personajes/index.mjs';
import { POSTURAS } from './personajes/posturas.mjs';
import { tira } from './muebles/animado.mjs';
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

const decorado = enUso({ ...muebles(), ...jardin() });
const animados = Object.fromEntries(Object.entries(decorado).filter(([, d]) => d.cuadros).map(([id, d]) => [id, tira(d.cuadros)]));

const grupos = { personaje: personajes(), retrato: retratos(), mueble: decorado, animacion: animados, objeto: objetos(), efecto: efectos(), valla: vallas() };
for (const [grupo, dibujos] of Object.entries(grupos)) {
  for (const [id, dibujo] of Object.entries(dibujos)) guardar(`assets/graficos/${grupo}/${id}.png`, dibujo);
}
// Siempre, porque lleva pintadas las alfombras, los cuadros y la sombra de cada mueble.
guardar('assets/graficos/escenario.png', escenario(), true);
guardar('assets/graficos/alrededores.png', alrededores());

// Icono de la página: el Pelusón ampliado sobre fondo rojo.
const icono = new Lienzo(192, 192).rect(0, 0, 192, 192, '#c8323c');
const hoja = grupos.personaje.peluson;
const [w, h] = [hoja.w / POSTURAS, hoja.h / 3];
for (let j = 0; j < h * 5; j++) for (let i = 0; i < w * 5; i++) {
  const o = (Math.floor(j / 5) * hoja.w + Math.floor(i / 5)) * 4;
  if (hoja.data[o + 3]) icono.data.set(hoja.data.subarray(o, o + 4), ((j + 6) * 192 + i + 16) * 4);
}
guardar('public/icono.png', icono);

// La interfaz la usa el CSS, no Phaser: va fuera de `graficos/` para que no entre en el atlas.
for (const [id, dibujo] of Object.entries(interfaz())) guardar(`assets/interfaz/${id}.png`, dibujo);
console.log(`${total} dibujos guardados`);
