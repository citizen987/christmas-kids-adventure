/**
 * Dibuja los gráficos en `assets/graficos/`, un PNG por dibujo.
 * `npm run assets` los rehace todos; `npm run assets -- roman sofa`, solo esos.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { compile } from '../../tools/content/compile.ts';
import { objetos, efectos } from './efectos.mjs';
import { alrededores } from './escenario/alrededores.mjs';
import { pngConPaleta } from './paleta-png.mjs';
import { escenario } from './escenario/index.mjs';
import { vallas } from './escenario/vallas.mjs';
import { iconos } from './iconos.mjs';
import { interfaz } from './interfaz/index.mjs';
import { jardin } from './jardin.mjs';
import { personajes, retratos } from './personajes/index.mjs';
import { postal } from './postal.mjs';
import { tira } from './muebles/animado.mjs';
import { muebles } from './muebles/index.mjs';
import { vinetas } from './vinetas.mjs';

const pedidos = process.argv.slice(2);
const raiz = new URL('../../', import.meta.url);
let total = 0;
const guardar = (ruta, dibujo, siempre = false, png = dibujo.png()) => {
  const id = ruta.split('/').at(-1).replace('.png', '');
  if (!siempre && pedidos.length && !pedidos.includes(id)) return;
  const destino = new URL(ruta, raiz);
  mkdirSync(new URL('.', destino), { recursive: true });
  writeFileSync(destino, png);
  total++;
};

/** Solo los muebles colocables: los que figuran en `data/mobiliario.yaml`. */
const { furniture: colocables, cover: portada } = compile();
const enUso = (dibujos) => Object.fromEntries(Object.entries(dibujos).filter(([id]) => id in colocables));

const decorado = enUso({ ...muebles(), ...jardin() });
const animados = Object.fromEntries(Object.entries(decorado).filter(([, d]) => d.cuadros).map(([id, d]) => [id, tira(d.cuadros)]));
/** Lo que un mueble enseña una vez, al ponerse así durante la partida. */
const cambios = Object.fromEntries(Object.entries(decorado).filter(([, d]) => d.cambio).map(([id, d]) => [id, tira(d.cambio)]));

const grupos = { personaje: personajes(), retrato: retratos(), mueble: decorado, animacion: animados, cambio: cambios, objeto: objetos(), efecto: efectos(), valla: vallas() };
for (const [grupo, dibujos] of Object.entries(grupos)) {
  for (const [id, dibujo] of Object.entries(dibujos)) guardar(`assets/graficos/${grupo}/${id}.png`, dibujo);
}
// Siempre también, porque se montan con los dibujos ya guardados.
for (const [id, dibujo] of Object.entries(vinetas())) guardar(`assets/graficos/vineta/${id}.png`, dibujo, true);
// Siempre, porque lleva pintadas las alfombras, los cuadros y la sombra de cada mueble.
guardar('assets/graficos/escenario.png', escenario(), true);
const fuera = alrededores();
guardar('assets/graficos/alrededores.png', fuera, false, pngConPaleta(fuera));

for (const [id, dibujo] of Object.entries(iconos(grupos.personaje.peluson))) guardar(`public/${id}.png`, dibujo);

// Siempre, como las viñetas.
const compartir = postal(portada);
guardar('public/postal.png', compartir, true, pngConPaleta(compartir));

// La interfaz la usa el CSS, no Phaser: va fuera de `graficos/` para que no entre en el atlas.
for (const [id, dibujo] of Object.entries(interfaz())) guardar(`assets/interfaz/${id}.png`, dibujo);
console.log(`${total} dibujos guardados`);
