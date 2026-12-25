# Arquitectura

```
data/  ──►  src/content.ts  ──►  src/logic/   reglas, sin gráficos
                                     ▲
                                 src/app.ts   une las piezas
                                  ▼       ▼
                          src/engine/   src/ui/
                            Phaser      menús y diálogos (HTML)
```

| Pieza | Responsabilidad |
|---|---|
| `src/logic/world.ts` | Colisiones al píxel y estancias |
| `src/logic/pathfinding.ts` | Qué se alcanza y por dónde. Explora una malla de 8 px y luego estira el camino en líneas rectas |
| `src/logic/session.ts` | La partida en marcha: recibe toques y tiempo, devuelve eventos |
| `src/logic/state.ts` | Datos de la partida, reparación y progreso |
| `src/logic/storage.ts` | Guardado, ajustes y reserva en memoria |
| `src/logic/i18n.ts` | Textos con parámetros |
| `src/engine/game.ts` | Dibuja la sesión y traduce toques a objetivos |
| `src/ui/` | Menús, pausa, inventario y diálogos |
| `src/app.ts` | Flujo entre pantallas, pausa y autoguardado |

## Cómo fluye un toque

1. `engine/game.ts` decide qué hay bajo el dedo: suelo, personaje u objeto.
2. `Session.tap()` calcula el camino.
3. En cada fotograma, `Session.update()` mueve al protagonista y devuelve eventos: `room`, `arrived`, `talk`, `picked`, `finished`.
4. `app.ts` actualiza la interfaz y guarda.

## Guardado

- En `localStorage`, claves `christmas-kids-adventure:partida` y `:ajustes`. Nada sale del dispositivo.
- Se guarda con cada evento, al pausar y al cambiar de app.
- `parseState` no se fía de nada: lo que falta o no encaja vuelve a su valor inicial. Si no se reconoce la versión o el protagonista, el menú avisa y permite empezar otra.
- Versión 2: la posición va en píxeles. Las partidas de la versión 1 conservan el progreso y vuelven al punto de inicio.
- Versión 3: casa nueva con más estancias. Las partidas anteriores conservan nombre, visitas, charlas e inventario, y vuelven al punto de inicio.
- Versión 4: casa más pequeña. Igual que antes: se conserva el progreso de las estancias que siguen existiendo.
- Si el navegador bloquea el guardado, se juega en memoria y el menú lo dice.

## Gráficos

- En el repositorio, cada dibujo es un PNG en `assets/graficos/`. Los personajes son hojas de 4 fotogramas (quieto, dos pasos, parpadeo) × 3 vistas (frente, espalda, lado).
- `assets/scripts/atlas.mjs`, un complemento de Vite, los junta en una sola imagen al compilar. El atlas no se guarda en el repositorio.
- `escenario.png` es el fondo entero, pintado a partir de `data/mapa.json`: suelos, muros, camino, piscina, alfombras, cuadros y la sombra de cada mueble. Lee los PNG ya guardados, así que respeta los retoques a mano. Un test avisa si no coinciden.
- El lienzo tiene pocos píxeles y se amplía un número entero de píxeles físicos: queda nítido y gasta poca batería.
- Cada estancia pertenece a una zona de luz (`zones` en `mapa.json`). El motor pone un velo sobre el fondo de las demás zonas y tiñe igual sus muebles y personajes.
- Personajes y muebles se ordenan por la altura de su base; alfombras y cuadros ya van pintados en el fondo.
- Phaser se descarga al empezar a jugar, no al abrir el menú.

## Pruebas

- **Lógica** (`tests/unit/`): incluye comprobar que todas las estancias, personajes y objetos son alcanzables, que no hay suelo aislado y que no faltan textos ni dibujos.
- **Móvil** (`tests/e2e/`): Chrome sin ventana, en vertical y horizontal, sobre la versión compilada. Una prueba completa la partida entera solo con toques.
- Con `?debug` en la dirección, `window.__juego` deja leer el estado. No permite cambiarlo. Con `?debug=4` se camina cuatro veces más rápido, para las pruebas.

## Publicación

`.github/workflows/ci.yml` prueba cada subida a `main` y, si todo está en verde, la publica en GitHub Pages. Si algo falla, sigue publicada la versión anterior.
