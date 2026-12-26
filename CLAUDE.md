# Christmas Kids Adventure

Aventura navideña point and click en 2D, para jugar en familia desde el móvil. Lee `docs/diseno.md` antes de cambiar el juego y `docs/backlog.md` para saber qué toca. Para diálogos, objetos y puzles, `docs/escribir-el-guion.md`.

La persona responsable trabaja solo desde la app de Claude en el móvil, sin ordenador. Habla en español, sin pedirle que ejecute nada en una terminal.

## Comandos

| Comando | Para qué |
|---|---|
| `npm ci` | Instalar |
| `npm run dev` | Servidor de desarrollo |
| `npm run check` | Todo: tipos, tests, compilación y pruebas en móvil |
| `npm run datos` | Comprobar `data/` en un segundo. Dice archivo y lugar de cada fallo |
| `npm test` | Tests de la lógica (unos 15 segundos) |
| `npm run test:e2e -- --project=vertical` | Pruebas con toques reales (`vertical` u `horizontal`) |
| `npm run assets` | Redibujar todos los gráficos. Obligatorio tras cualquier cambio en `data/estancias/`, `data/escenario.yaml` o `data/mobiliario.yaml`, porque el fondo lleva las sombras de los muebles |
| `npm run assets -- roman sofa` | Redibujar solo esos |
| `npm run sonidos` | Guardar los sonidos en WAV para oírlos |
| `npm run capturas` | Rehacer `docs/capturas/`. Dice cuáles cambian y solo guarda esas |

`@playwright/test` está fijado a la versión del Chromium preinstalado en las sesiones en la nube. No la subas sin comprobarlo.

## Reglas

- **Iteraciones pequeñas.** Cada una termina en algo que se pueda probar en el móvil. Al entregar, para y espera el visto bueno.
- **Sin pull requests.** Se trabaja y se entrega directamente en `main`. Cada subida pasa las pruebas en GitHub y solo se publica si están en verde. Antes de subir, `npm run check` completo.
- **El guion se decide con la persona responsable** antes de implementarlo.
- **Repositorio público:** solo los nombres inventados del README. Nada personal en código, datos, commits o capturas.
- **Nada de terceros** en arte, sonido o textos. Única excepción: la letra, Jersey 10 (decisión 20). El pixel art se dibuja en `assets/scripts/`, un PNG por dibujo. Si alguno se retoca a mano, quita antes su dibujo del script para que no lo pise.
- **Público:** niños de 7 años acompañados de sus padres. Textos cortos, con guiños para adultos. Partida de 15 minutos como máximo, sin contar lo opcional.
- **Sin aspecto de cuadrícula:** posiciones en píxeles, formas redondeadas y caminos en línea recta.
- **Volumen:** los dibujos usan `assets/scripts/volumen.mjs` (luz arriba a la izquierda, rampas y contorno teñido). Nada de colores planos. Los muebles y objetos con cuerpo se modelan con `modelo.mjs`, que da la perspectiva exacta.
- **La interfaz son objetos de Navidad** (libro, carta, cartel…), dibujados en `assets/scripts/interfaz/` y con una sola letra, pixel y gruesa. Nada de cajas planas de CSS. Ver «Interfaz» en `docs/diseno.md`.
- **Los sonidos son recetas** en `data/sonidos.yaml`, sin grabaciones. Todo botón suena, y nada importante se dice solo con sonido. Ver `docs/sonido.md`.
- **La vibración acompaña, no destaca:** patrones en `data/vibraciones.yaml`, cortos, y nada importante se dice solo con ella. Lo que se repite sin parar no vibra. Ver `docs/vibracion.md`.
- **Ninguna pantalla se desplaza:** todo cabe en 360 × 603 (móvil con las barras del navegador), también con texto grande y tumbado. Lo comprueba `cabe()` en las pruebas.
- **Espacios compactos:** ver «Escala» en `docs/diseno.md`.
- **Sin CDN:** las librerías van por npm y dentro de la compilación.
- **El contenido va en `data/`, nunca en el código:** ni nombres de personajes, objetos o estancias, ni frases, ni puzles. Si el guion necesita algo que no existe, se añade una condición o un efecto en `src/logic/story/`, no un caso especial. Lo que cambia de sitio o de aspecto se escribe con `estados`, no con código.
- **Un archivo, una tarea.** Si uno crece mezclando cosas, se parte.
- **`src/logic/` no importa Phaser ni toca el DOM.** Las reglas del juego van ahí, con test.
- **Todo texto visible** va en `data/`: los de la interfaz en `interfaz.yaml`, también las etiquetas de accesibilidad; los demás, junto a su personaje, objeto, estancia o escena.
- **Tres idiomas:** se escribe en castellano y todo texto nuevo o cambiado se traduce al catalán y al inglés en `data/traducciones/`, en la misma entrega.
- **Los gestos y la cámara** se deciden en `src/logic/view/`, sin Phaser ni página. Un dedo que se arrastra nunca hace andar.
- **Sin controles de movimiento en pantalla.** Zonas táctiles de 44 px como mínimo.
- Si cambia el formato de la partida, sube `SAVE_VERSION`, añade la migración en `src/logic/save/parse.ts` y un test con una partida antigua.
- `tools/` y lo que importa de `src/logic/` lo ejecuta Node directamente: importaciones con `.ts` y sin propiedades en el constructor (`private readonly x` como parámetro).
- Identificadores del código en inglés; datos, comentarios y documentación en español.

## Antes de entregar

1. `npm run check` en verde. Los tests de móvil fallan si la consola muestra errores o avisos.
2. `npm run capturas` y mirar las imágenes.
3. Actualizar la documentación:

| Si cambia… | Actualiza |
|---|---|
| Reglas, controles o pantallas | `docs/diseno.md` |
| Historia, diálogos o puzles | `docs/guion.md` |
| Sonidos | `docs/sonido.md` |
| Vibraciones | `docs/vibracion.md` |
| Lo que se puede escribir en una escena | `docs/escribir-el-guion.md` |
| Estructura del código o de los datos | `docs/arquitectura.md`, `data/README.md` |
| Una decisión con alternativas | `docs/decisiones.md` |
| Cualquier entrega | `docs/iteraciones.md`, `docs/backlog.md` y la versión de `package.json` |

4. Subir a `main`, comprobar que «Probar y publicar» termina bien y explicar en el chat: qué cambia, qué probar en el móvil, capturas y qué se propone después.
