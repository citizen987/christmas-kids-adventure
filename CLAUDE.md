# Christmas Kids Adventure

Aventura navideña point and click en 2D, para jugar en familia desde el móvil. Lee `docs/diseno.md` antes de cambiar el juego y `docs/backlog.md` para saber qué toca.

La persona responsable trabaja solo desde la app de Claude en el móvil, sin ordenador. Habla en español, sin pedirle que ejecute nada en una terminal.

## Comandos

| Comando | Para qué |
|---|---|
| `npm ci` | Instalar |
| `npm run dev` | Servidor de desarrollo |
| `npm run check` | Todo: tipos, tests, compilación y pruebas en móvil |
| `npm test` | Tests de la lógica (menos de un segundo) |
| `npm run test:e2e -- --project=vertical` | Pruebas con toques reales (`vertical` u `horizontal`) |
| `npm run assets` | Volver a dibujar `assets/graficos/` tras tocar `assets/scripts/` |
| `npm run capturas` | Rehacer `docs/capturas/` |

`@playwright/test` está fijado a la versión del Chromium preinstalado en las sesiones en la nube. No la subas sin comprobarlo.

## Reglas

- **Iteraciones pequeñas.** Cada una termina en algo que se pueda probar en el móvil. Al entregar, para y espera el visto bueno.
- **El guion se decide con la persona responsable** antes de implementarlo.
- **Repositorio público:** solo los nombres inventados del README. Nada personal en código, datos, commits o capturas.
- **Nada de terceros** en arte, sonido o textos. El pixel art se dibuja en `assets/scripts/`; no edites el PNG a mano.
- **Sin CDN:** las librerías van por npm y dentro de la compilación.
- **`src/logic/` no importa Phaser ni toca el DOM.** Las reglas del juego van ahí, con test.
- **Todo texto visible** va en `data/i18n/es.json`, también las etiquetas de accesibilidad.
- **Sin controles de movimiento en pantalla.** Zonas táctiles de 44 px como mínimo.
- Si cambia el formato de la partida, sube `SAVE_VERSION`, añade la migración en `parseState` y un test con una partida antigua.
- Identificadores del código en inglés; datos, comentarios y documentación en español.

## Antes de entregar

1. `npm run check` en verde. Los tests de móvil fallan si la consola muestra errores o avisos.
2. `npm run capturas` y mirar las imágenes.
3. Actualizar la documentación:

| Si cambia… | Actualiza |
|---|---|
| Reglas, controles o pantallas | `docs/diseno.md` |
| Historia, diálogos o puzles | `docs/guion.md` |
| Estructura del código o de los datos | `docs/arquitectura.md`, `data/README.md` |
| Una decisión con alternativas | `docs/decisiones.md` |
| Cualquier entrega | `docs/iteraciones.md`, `docs/backlog.md` y la versión de `package.json` |

4. Rama y pull request con: qué cambia, qué probar en el móvil, capturas y qué se propone después.
