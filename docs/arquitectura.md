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
| `src/logic/world.ts` | Cuadrícula, colisiones y estancias |
| `src/logic/pathfinding.ts` | Qué se alcanza y por dónde |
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
- Si el navegador bloquea el guardado, se juega en memoria y el menú lo dice.

## Gráficos

- `npm run assets` dibuja todo por código y lo empaqueta en un atlas. El resultado es idéntico cada vez.
- El lienzo tiene pocos píxeles y se amplía un número entero de píxeles físicos: queda nítido y gasta poca batería.
- El suelo se compone en una sola imagen al empezar. Personajes y muebles se ordenan por la altura de sus pies.
- Phaser se descarga al empezar a jugar, no al abrir el menú.

## Pruebas

- **Lógica** (`tests/unit/`): incluye comprobar que todas las estancias, personajes y objetos son alcanzables, que no hay suelo aislado y que no faltan textos ni dibujos.
- **Móvil** (`tests/e2e/`): Chrome sin ventana, en vertical y horizontal, sobre la versión compilada. Una prueba completa la partida entera solo con toques.
- Con `?debug` en la dirección, `window.__juego` deja leer el estado. No permite cambiarlo.

## Publicación

`.github/workflows/ci.yml` prueba cada pull request. Al fusionar en `main`, prueba y publica en GitHub Pages.
