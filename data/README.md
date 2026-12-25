# data/

Todo el contenido del juego, separado del código.

| Archivo | Contenido |
|---|---|
| `mapa.json` | Escenario completo en píxeles: estancias, suelos, muros, vallas, camino, muebles, personajes y objetos |
| `mobiliario.json` | Hueco que ocupa cada mueble en el suelo, en píxeles. `flat`: decoración que no bloquea el paso y se pinta en el fondo (`suelo` o `pared`) |
| `personajes.json` | Lista de personajes y cuáles son elegibles |
| `objetos.json` | Objetos que se pueden recoger |
| `dialogos.json` | Conversaciones de cada personaje, como claves de texto. Cada visita avanza a la siguiente |
| `i18n/es.json` | Todos los textos en español. Para traducir se copia este archivo |

En `mapa.json`:

- Las formas son `["rect", x, y, ancho, alto]` o `["ellipse", centroX, centroY, radioX, radioY]`.
- Los muebles y personajes se colocan por el centro de su base.
- Los muros indican su remate; la cara frontal, de `wallFace` píxeles, se pinta debajo y también bloquea el paso.
- `path` es el camino de adoquines, `decks` las zonas de losas y `pool` la piscina. Solo se pintan: no bloquean el paso.
- Tras cualquier cambio en el mapa hay que repintar el fondo con `npm run assets`.

El personaje `companion` es el niño o la niña que no se ha elegido.

Los puzles tendrán aquí su propio archivo cuando el guion esté decidido.
